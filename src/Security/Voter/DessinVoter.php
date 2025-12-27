<?php

namespace App\Security\Voter;

use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Authorization\Voter\Voter;

final class DessinVoter extends Voter
{
    public const VIEW = 'DESSIN_VIEW';
    public const EDIT = 'DESSIN_EDIT';
    public const DELETE = 'DESSIN_DELETE';
    public const SAVE = 'DESSIN_SAVE';

    protected function supports(string $attribute, mixed $subject): bool
    {
        // replace with your own logic
        // https://symfony.com/doc/current/security/voters.html
        return in_array($attribute, [self::VIEW, self::EDIT, self::DELETE, self::SAVE])
            && $subject instanceof \App\Entity\Dessin;
    }

    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token): bool
    {
        $user = $token->getUser();

        switch ($attribute) {
            case self::DELETE or self::VIEW or self::EDIT or self::SAVE:
                if ($user === null || !$subject->getAuteur()->contains($user)) {
                    return false;
                }
                return true;
        }

        return false;
    }
}
