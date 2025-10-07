<?php

namespace App\Entity;

use App\Repository\UtilisateurRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Bridge\Doctrine\Validator\Constraints\UniqueEntity;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;
use Symfony\Component\Validator\Constraints as Assert;


#[ORM\Entity(repositoryClass: UtilisateurRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ORM\UniqueConstraint(name: 'UNIQ_IDENTIFIER_LOGIN', fields: ['login'])]
#[ORM\UniqueConstraint(name: 'UNIQ_IDENTIFIER_EMAIL', fields: ['adresseEmail'])]
#[UniqueEntity('login', message : "Ce login est déjà pris !")]
#[UniqueEntity('adresseEmail',  message : "Cette adresse existe déjà !")]
class Utilisateur implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;



    #[Assert\NotNull]
    #[Assert\NotBlank]
    #[Assert\Length(min: 4, max: 20, minMessage: 'Le login est beaucoup trop court (min:4)', maxMessage: 'Le login est beaucoup trop long (max:20)')]
    #[ORM\Column(length: 180)]
    private ?string $login = null;

    /**
     * @var list<string> The user roles
     */
    #[ORM\Column]
    private array $roles = [];

    /**
     * @var string The hashed password
     */
    #[ORM\Column]
    private ?string $password = null;


    #[Assert\NotNull]
    #[Assert\NotBlank]
    #[Assert\Email(message: 'The email {{ value }} is not a valid email.')]
    #[ORM\Column(length: 255)]
    private ?string $adresseEmail = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $nomPhotoProfil = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private ?\DateTimeImmutable $dateInscription = null;

    /**
     * @var Collection<int, Dessin>
     */
    #[ORM\ManyToMany(targetEntity: Dessin::class, mappedBy: 'auteur')]
    #[ORM\OrderBy(["dateCreation" => "DESC"])]
    private Collection $dessins;

    public function __construct()
    {
        $this->dessins = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getLogin(): ?string
    {
        return $this->login;
    }

    public function setLogin(string $login): static
    {
        $this->login = $login;

        return $this;
    }

    /**
     * A visual identifier that represents this user.
     *
     * @see UserInterface
     */
    public function getUserIdentifier(): string
    {
        return (string) $this->login;
    }

    /**
     * @see UserInterface
     */
    public function getRoles(): array
    {
        $roles = $this->roles;
        // guarantee every user at least has ROLE_USER
        $roles[] = 'ROLE_USER';

        return array_unique($roles);
    }

    /**
     * @param list<string> $roles
     */
    public function setRoles(array $roles): static
    {
        $this->roles = $roles;

        return $this;
    }

    /**
     * @see PasswordAuthenticatedUserInterface
     */
    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;

        return $this;
    }

    #[\Deprecated]
    public function eraseCredentials(): void
    {
        // @deprecated, to be removed when upgrading to Symfony 8
    }

    public function getAdresseEmail(): ?string
    {
        return $this->adresseEmail;
    }

    public function setAdresseEmail(string $adresseEmail): static
    {
        $this->adresseEmail = $adresseEmail;

        return $this;
    }

    public function getNomPhotoProfil(): ?string
    {
        return $this->nomPhotoProfil;
    }

    public function setNomPhotoProfil(?string $nomPhotoProfil): static
    {
        $this->nomPhotoProfil = $nomPhotoProfil;

        return $this;
    }

    public function getDateInscription(): ?\DateTimeImmutable
    {
        return $this->dateInscription;
    }

    public function setDateInscription(\DateTimeImmutable $dateInscription): static
    {
        $this->dateInscription = $dateInscription;

        return $this;
    }

    #[ORM\PrePersist]
    public function prePersistDateInscription(): void
    {
        $this->dateInscription = new \DateTimeImmutable();
    }

    /**
     * @return Collection<int, Dessin>
     */
    public function getDessins(): Collection
    {
        return $this->dessins;
    }

    public function addDessin(Dessin $dessin): static
    {
        if (!$this->dessins->contains($dessin)) {
            $this->dessins->add($dessin);
            $dessin->addAuteur($this);
        }

        return $this;
    }

    public function removeDessin(Dessin $dessin): static
    {
        if ($this->dessins->removeElement($dessin)) {
            $dessin->removeAuteur($this);
        }

        return $this;
    }

}
