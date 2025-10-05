<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class CanvasController extends AbstractController
{
    #[Route('/canvas', name: 'canvas')]
    public function index(): Response
    {
        return $this->render('canvas/canvas.html.twig');
    }
}
