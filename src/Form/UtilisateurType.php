<?php

namespace App\Form;

use App\Entity\Utilisateur;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Form\Extension\Core\Type\EmailType;
use Symfony\Component\Form\Extension\Core\Type\FileType;
use Symfony\Component\Form\Extension\Core\Type\PasswordType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Validator\Constraints\File;
use Symfony\Component\Validator\Constraints\Length;
use Symfony\Component\Validator\Constraints\NotBlank;
use Symfony\Component\Validator\Constraints\NotNull;
use Symfony\Component\Validator\Constraints\Regex;

class UtilisateurType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {

        $isEditing = $options['is_editing'];

        $builder
            ->add('login', TextType::class, [
                'attr' => [
                    'autocomplete' => "username",
                ]
            ])
            ->add('adresseEmail', EmailType::class, [
                'attr' => [
                    'autocomplete' => "email",
                ]
            ])
            ->add('plainPassword', PasswordType::class, [
                'mapped' => false,
                'required' => !$isEditing,
                'attr' => [
                    'pattern' => "^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d\w\W]{8,30}$",
                    'placeholder' => $isEditing ? 'Laissez vide pour ne pas changer le mot de passe' : 'Entrez un mot de passe sécurisé',
                    'autocomplete' => "new-password",
                ],
                'constraints' => $isEditing ? [
                    new Length(min: 8, max: 30, minMessage: "Le mot de passe est trop court.", maxMessage: "Le mot de passe est trop long."),
                    new Regex("#^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d\w\W]{8,30}$#", message: "Le mot de passe doit contenir une majuscule, une minuscule et un chiffre."),
                ] : [
                    new NotBlank(),
                    new NotNull(),
                    new Length(min: 8, max: 30, minMessage: "Le mot de passe que vous avez saisi est beaucoup trop court!", maxMessage: "Le mot de passe que vous avez saisi est beaucoup trop long!"),
                    new Regex("#^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d\w\W]{8,30}$#", message: "Il faut que le mot de passe ait au moins une minuscule, une majuscule et un chiffre"),
                ],
            ]);

        if ($isEditing) {
            $builder->add('confirmPassword', PasswordType::class, [
                'mapped' => false,
                'required' => false,
                'attr' => [
                    'placeholder' => 'Confirmez le mot de passe',
                    'pattern' => "^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d\w\W]{8,30}$",
                    'autocomplete' => "new-password",
                ],
            ]);
        } else {
            $builder->add('localJsonCanvasData', HiddenType::class, [
                'mapped' => false,
                'required' => false,
                'attr' => [
                    'class' => 'input-local-canvas-data'
                ]
            ]);
        }

        $builder
        ->add('fichierPhotoProfil', FileType::class, [
                //Les assertions
                'required' => false,
                "mapped" => false,
                'attr' => [
                    'accept' => 'image/png', 'image/jpeg'
                ],
                "constraints" => [
                    new File(maxSize: '10M', mimeTypes: ['image/png', 'image/jpeg'], maxSizeMessage: "La taille de ce fichier est beaucoup trop volumineuse !", mimeTypesMessage: "Le format de ce fichier n'est pas supporté!", extensions: ['jpg', 'png', 'jpeg'], extensionsMessage: "Le format de ce fichier n'est pas supporté!")
                ]
            ])
            ->add('submit', SubmitType::class)
        ;
    }

    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'data_class' => Utilisateur::class,
            'is_editing' => false,
        ]);
    }
}
