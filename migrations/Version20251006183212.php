<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20251006183212 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE dessin_utilisateur (dessin_id INT NOT NULL, utilisateur_id INT NOT NULL, PRIMARY KEY(dessin_id, utilisateur_id))');
        $this->addSql('CREATE INDEX IDX_3566D02F960562E ON dessin_utilisateur (dessin_id)');
        $this->addSql('CREATE INDEX IDX_3566D02FB88E14F ON dessin_utilisateur (utilisateur_id)');
        $this->addSql('ALTER TABLE dessin_utilisateur ADD CONSTRAINT FK_3566D02F960562E FOREIGN KEY (dessin_id) REFERENCES dessin (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');
        $this->addSql('ALTER TABLE dessin_utilisateur ADD CONSTRAINT FK_3566D02FB88E14F FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id) ON DELETE CASCADE NOT DEFERRABLE INITIALLY IMMEDIATE');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE SCHEMA public');
        $this->addSql('ALTER TABLE dessin_utilisateur DROP CONSTRAINT FK_3566D02F960562E');
        $this->addSql('ALTER TABLE dessin_utilisateur DROP CONSTRAINT FK_3566D02FB88E14F');
        $this->addSql('DROP TABLE dessin_utilisateur');
    }
}
