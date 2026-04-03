<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use App\Entity\Dessin;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Security\Http\Attribute\IsGranted;

final class DessinController extends AbstractController
{
    #[IsGranted('ROLE_USER')]
    #[Route('/dessins', name: 'creerDessin', methods: ['POST'])]
    public function creerDessin(EntityManagerInterface $entityManager): Response
    {
        $dessin = new Dessin();
        $dessin->setTitre('Nouveau dessin');
        $dessin->addAuteur($this->getUser());
        $dessin->setDateCreation(new \DateTime());

        $entityManager->persist($dessin);
        $entityManager->flush();

        return $this->redirectToRoute('afficherDessin', [
            'id' => $dessin->getId(),
        ]);
    }

    #[IsGranted(attribute: 'DESSIN_DELETE', subject: 'dessin')]
    #[Route('/dessins/{id}', name: 'supprimerDessin', options: ['expose' => true], methods: ['DELETE'])]
    public function supprimerDessin(Dessin $dessin, EntityManagerInterface $entityManager): Response
    {
        $entityManager->remove($dessin);
        $entityManager->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    #[IsGranted(attribute: 'DESSIN_VIEW', subject: 'dessin')]
    #[Route('/dessins/{id}', name: 'afficherDessin', methods: ['GET'])]
    public function afficherDessin(Dessin $dessin): Response
    {
        return $this->render('canvas/canvas.html.twig', [
            'dessin' => $dessin,
        ]);
    }

    #[Route('/dessin', name: 'afficherDessinNonConnecte', methods: ['GET'])]
    public function afficherDessinNonConnecte(): Response
    {
        if ($this->getUser() !== null) {
            return $this->redirectToRoute('pageDessins', ['login' => $this->getUser()->getLogin()]);
        }

        $dessin = new Dessin();
        $dessin->setTitre('Mode non connecté');
        $dessin->setDateCreation(new \DateTime());

        return $this->render('canvas/canvas.html.twig', [
            'dessin' => $dessin,
        ]);
    }

    #[isGranted(attribute: 'DESSIN_SAVE', subject: 'dessin')]
    #[Route('/dessins/{id}', name: 'sauvegarderDessin', options: ['expose' => true], methods: ['PATCH'])]
    public function sauvegarderDessin(Dessin $dessin, EntityManagerInterface $entityManager, Request $request): Response
    {
        $jsonData = $request->getContent();
        $data = json_decode($jsonData, true);
        if (!$data) {
            return new JsonResponse(['message' => "Le dessin n'a pas pu être sauvegardé."], Response::HTTP_BAD_REQUEST);
        }

        $dessin->setData($data);
        $entityManager->persist($dessin);
        $entityManager->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    #[IsGranted(attribute: 'DESSIN_EDIT', subject: 'dessin')]
    #[Route('/dessins/{id}/maj', name: 'miseAJourDessin', options: ['expose' => true], methods: ['PATCH'])]
    public function miseAJourDessin(Request $request, Dessin $dessin, EntityManagerInterface $entityManager): JsonResponse
    {
        try {
            $data = json_decode($request->getContent(), true, 512, JSON_THROW_ON_ERROR);
            $titre = $data['titre'] ?? null;
            if (empty($titre) || !is_string($titre)) {
                return new JsonResponse(['error' => 'Le titre ne peut pas être vide'], Response::HTTP_BAD_REQUEST);
            }
            $titre = trim($titre);
            if (strlen($titre) < 3 || strlen($titre) > 255) {
                return new JsonResponse(['error' => 'Le format du titre n\'est pas bon'], Response::HTTP_BAD_REQUEST);
            }

            $dessin->setTitre($titre);
            $entityManager->flush();
            return new JsonResponse(null, Response::HTTP_NO_CONTENT);
        } catch (\Exception $e) {
            return new JsonResponse(['error' => 'Erreur: ' . $e->getMessage()], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
