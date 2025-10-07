<?php

namespace App\Controller;

use App\Entity\Utilisateur;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use App\Entity\Dessin;
use App\Repository\DessinRepository;
use Doctrine\ORM\EntityManagerInterface;

final class DessinController extends AbstractController
{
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

    #[Route('/dessins/{id}', name: 'supprimerDessin', options: ['expose' => true], methods: ['DELETE'])]
    public function supprimerDessin(?Dessin $dessin, EntityManagerInterface $entityManager): Response
    {
        $entityManager->remove($dessin);
        $entityManager->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    #[Route('/dessins/{id}', name: 'afficherDessin', methods: ['GET'])]
    public function afficherDessin(?Dessin $dessin): Response
    {
        if (!isset($dessin)) {
            $this->addFlash('error', 'Dessin inexistant');
            return $this->redirectToRoute('dessins'); // a refaire quand utilisateurs
        }

        /** @var Utilisateur $utilisateur */
        $utilisateur = $this->getUser();
        if (!$dessin->getAuteur()->contains($utilisateur)) {
            $this->addFlash('error', 'Vous n\'etes pas un auteur de ce dessin');
            return $this->redirectToRoute('pageDessins', ['login' => $utilisateur->getLogin()]);
        }

        return $this->render('dessins/page_dessin.html.twig', [
            'dessin' => $dessin,
        ]);
    }

}
