<?php

namespace App\Service;

use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\HttpFoundation\Session\Session;

readonly class FlashMessageHelper implements FlashMessageHelperInterface
{
    public function __construct(private RequestStack $requestStack){}

    public function addFormErrorsAsFlash(FormInterface $form) : void
    {
        $errors = $form->getErrors(true);
        foreach ($errors as $error) {
            $errorMsg = $error->getMessage();
            /* @var $session Session */
            $session = $this->requestStack->getSession();
            $flashBag =  $session->getFlashBag();
            $flashBag->add("error", $errorMsg);
        }
    }

    public function addFlash(string $categorie, string $message): void {
        $flashBag = $this->requestStack->getSession()->getFlashBag();
        $flashBag->add($categorie, $message);
    }
}