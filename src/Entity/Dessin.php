<?php

namespace App\Entity;

use App\Repository\DessinRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: DessinRepository::class)]
class Dessin
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    private ?string $titre = null;

    #[ORM\Column]
    private ?\DateTime $dateCreation = null;

    /**
     * @var Collection<int, Utilisateur>
     */
    #[ORM\ManyToMany(targetEntity: Utilisateur::class, inversedBy: 'dessins')]
    private Collection $auteur;

    #[ORM\Column(length: 8, nullable: true)]
    private ?string $codePartage = null;

    #[ORM\Column(nullable: true)]
    private ?array $data = null;

    public function __construct()
    {
        $this->auteur = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTitre(): ?string
    {
        return $this->titre;
    }

    public function setTitre(string $titre): static
    {
        $this->titre = $titre;

        return $this;
    }

    public function getDateCreation(): ?\DateTime
    {
        return $this->dateCreation;
    }

    public function setDateCreation(\DateTime $dateCreation): static
    {
        $this->dateCreation = $dateCreation;

        return $this;
    }

    /**
     * @return Collection<int, Utilisateur>
     */
    public function getAuteur(): Collection
    {
        return $this->auteur;
    }

    public function addAuteur(Utilisateur $auteur): static
    {
        if (!$this->auteur->contains($auteur)) {
            $this->auteur->add($auteur);
        }

        return $this;
    }

    public function removeAuteur(Utilisateur $auteur): static
    {
        $this->auteur->removeElement($auteur);

        return $this;
    }

    public function getData(): ?array
    {
        return $this->data;
    }

    public function setData(?array $data): static
    {
        $this->data = $data;

        return $this;
    }

    public function getCodePartage(): ?string
    {
        return $this->codePartage;
    }

    public function setCodePartage(?string $codePartage = null): static
    {
        if ($codePartage === null) {
            // Génère un code unique automatiquement
            $this->codePartage = bin2hex(random_bytes(4));
        } else {
            $this->codePartage = $codePartage;
        }
        return $this;
    }

    public function getCodePartage(): ?string
    {
        return $this->codePartage;
    }

    public function setCodePartage(?string $codePartage = null): static
    {
        if ($codePartage === null) {
            // Génère un code unique automatiquement
            $this->codePartage = bin2hex(random_bytes(4));
        } else {
            $this->codePartage = $codePartage;
        }
        return $this;
    }
}
