<?php

namespace App\Controller;

use App\Entity\Utilisateur;
use App\Form\UtilisateurType;
use App\Repository\UtilisateurRepository;
use App\Service\FlashMessageHelperInterface;
use App\Service\UtilisateurManager;
use App\Service\UtilisateurManagerInterface;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Authentication\AuthenticationUtils;

final class UtilisateurController extends AbstractController
{
    #[Route('/inscription', name: 'inscription', methods: ["GET", "POST"])]
    public function inscription(Request $request, EntityManagerInterface $entityManager, FlashMessageHelperInterface $flashMessageHelper, UtilisateurManagerInterface $utilisateurManager): Response
    {

        //Déjà connecté...
        if ($this->isGranted('ROLE_USER')) {
            return $this->redirectToRoute('feed');
        }

        $utilisateur = new Utilisateur();
        $form = $this->createForm(UtilisateurType::class, $utilisateur, [
            'method' => 'POST',
            'action' => $this->generateURL('inscription')
        ]);

        $form->handleRequest($request);
        if ($form->isSubmitted() && $form->isValid()) {
            $mdpUtilisateur = $form["plainPassword"]->getData();
            $photoProfilUtilisateur = $form["fichierPhotoProfil"]->getData();
            $utilisateurManager->processNewUtilisateur($utilisateur, $mdpUtilisateur, $photoProfilUtilisateur);
            $entityManager->persist($utilisateur);
            $entityManager->flush();

            $this->addFlash('success', 'Inscription réussie !');


         //   return $this->redirectToRoute('feed');
        }

        $flashMessageHelper->addFormErrorsAsFlash($form);

        return $this->render('utilisateur/inscription.html.twig', [
            'formualaireUtilisateur' => $form
        ]);
    }

    #[Route('/connexion', name: 'connexion', methods: ["GET", "POST"])]
    public function connexion(AuthenticationUtils $authenticationUtils): Response
    {

        //Déjà connecté...
        if ($this->isGranted('ROLE_USER')) {
            return $this->redirectToRoute('feed');
        }
        $lastUsername = $authenticationUtils->getLastUsername();
        return $this->render('utilisateur/connexion.html.twig', ['lastUsername' => $lastUsername]);

    }



}