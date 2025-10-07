<?php

namespace App\Controller;

use App\Entity\Utilisateur;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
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
        /** @var Utilisateur $utilisateur */
        $utilisateur = $this->getUser();
        if (!$dessin->getAuteur()->contains($utilisateur)) {
            $this->addFlash('error', 'Vous n\'etes pas un auteur de ce dessin');
            return $this->redirectToRoute('pageDessins', ['login' => $utilisateur->getLogin()]);
        }

        $entityManager->remove($dessin);
        $entityManager->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT);
    }

    #[IsGranted('ROLE_USER')]
    #[Route('/dessins/{id}', name: 'afficherDessin', methods: ['GET'])]
    public function afficherDessin(Dessin $dessin): Response
    {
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
