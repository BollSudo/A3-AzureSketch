<?php

namespace App\Entity;

use App\Repository\AccesDessinRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: AccesDessinRepository::class)]
class AccesDessin
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private ?int $idDessin = null;

    #[ORM\Column]
    private ?int $idUtilisateur = null;

    #[ORM\Column(nullable: true)]
    private ?\DateTime $dateExpiration = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getIdDessin(): ?int
    {
        return $this->idDessin;
    }

    public function setIdDessin(int $idDessin): static
    {
        $this->idDessin = $idDessin;

        return $this;
    }

    public function getIdUtilisateur(): ?int
    {
        return $this->idUtilisateur;
    }

    public function setIdUtilisateur(int $idUtilisateur): static
    {
        $this->idUtilisateur = $idUtilisateur;

        return $this;
    }

    public function getDateExpiration(): ?\DateTime
    {
        return $this->dateExpiration;
    }

    public function setDateExpiration(?\DateTime $dateExpiration): static
    {
        $this->dateExpiration = $dateExpiration;

        return $this;
    }
}
