<?php

namespace App\Controller;

use App\Entity\Utilisateur;
use App\Form\UtilisateurType;
use App\Service\FlashMessageHelperInterface;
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
            return $this->redirectToRoute('dessins');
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
            return $this->redirectToRoute('connexion');
        } else {
            $flashMessageHelper->addFormErrorsAsFlash($form);
        }

        return $this->render('utilisateur/inscription.html.twig', [
            'formulaireInscription' => $form
        ]);
    }

    #[Route('/connexion', name: 'connexion', methods: ["GET", "POST"])]
    public function connexion(AuthenticationUtils $authenticationUtils): Response
    {

        //Déjà connecté...
        if ($this->isGranted('ROLE_USER')) {
            return $this->redirectToRoute('dessins');
        }
        $lastUsername = $authenticationUtils->getLastUsername();
        return $this->render('utilisateur/connexion.html.twig', ['lastUsername' => $lastUsername]);

    }

    #[Route('/profil', name: 'profil', methods: ['GET', 'POST'])]
    public function modifierProfil(Request $request, EntityManagerInterface $entityManager, FlashMessageHelperInterface $flashMessageHelper, UtilisateurManagerInterface $utilisateurManager): Response {
        /** @var Utilisateur|null $utilisateur */
        $utilisateur = $this->getUser();

        // Rediriger vers la connexion si non connecté
        if (!$utilisateur) {
            return $this->redirectToRoute('connexion');
        }

        $ancienLogin = $utilisateur->getLogin();
        $ancienEmail = $utilisateur->getAdresseEmail();

        $form = $this->createForm(UtilisateurType::class, $utilisateur, [
            'is_editing' => true,
            'method' => 'POST',
            'action' => $this->generateUrl('profil'),
        ]);

        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $mdpUtilisateur = $form['plainPassword']->getData();
            $confirmation = $form['confirmPassword']->getData();
            $photoProfilUtilisateur = $form['fichierPhotoProfil']->getData();

            $modifie = false;

            if (
                $utilisateur->getLogin() !== $ancienLogin ||
                $utilisateur->getAdresseEmail() !== $ancienEmail ||
                $photoProfilUtilisateur ||
                $mdpUtilisateur
            ) {
                $modifie = true;
            }

            if (!$modifie) {
                $this->addFlash('info', 'Aucune modification n\'a été effectuée.');
                return $this->redirectToRoute('profil');
            }

            if ($mdpUtilisateur) {
                if ($mdpUtilisateur !== $confirmation) {
                    $this->addFlash('error', 'Les mots de passe ne correspondent pas.');
                    return $this->redirectToRoute('profil');
                }
            }

            // Mise à jour avec ou sans mot de passe
            $utilisateurManager->processUpdateUtilisateur($utilisateur, $mdpUtilisateur, $photoProfilUtilisateur);

            $entityManager->persist($utilisateur);
            $entityManager->flush();

            $this->addFlash('success', 'Profil mis à jour avec succès !');
            return $this->redirectToRoute('profil');

        } else {
            $flashMessageHelper->addFormErrorsAsFlash($form);
        }

        return $this->render('utilisateur/profil.html.twig', [
            'formulaireProfil' => $form,
        ]);
    }




}