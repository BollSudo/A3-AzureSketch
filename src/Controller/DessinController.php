<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use App\Entity\Dessin;

final class DessinController extends AbstractController
{
    #[Route('/dessin', name: 'app_dessin')]
    public function index(): Response
    {
        return $this->render('dessin/index.html.twig', [
            'controller_name' => 'DessinController',
        ]);
    }

    #[Route('/dessins', name: 'dessins', methods: ["GET"])]
    public function dessins(): Response
    {
        $dessin1 = new Dessin();
        $dessin1->setTitre("Dessin 1");
        $dessin1->setDateCreation(new \DateTime());

        $dessin2 = new Dessin();
        $dessin2->setTitre("Dessin 2");
        $dessin2->setDateCreation(new \DateTime());

        $dessins = [
            $dessin1,
            $dessin2
        ];

        return $this->render('dessin/dessins.html.twig', [
            'dessins' => $dessins,
        ]);
    }

}
