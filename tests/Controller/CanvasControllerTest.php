<?php

namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

final class CanvasControllerTest extends WebTestCase
{
    public function testCanvasPage(): void
    {
        $client = static::createClient();
        $client->request('GET', '/canvas');

        self::assertResponseIsSuccessful();
    }
}
