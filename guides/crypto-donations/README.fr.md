# Créer une page de dons avec Cryptanio Pay

[English](README.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · **Français** · [Русский](README.ru.md) · [한국어](README.ko.md) · [日本語](README.ja.md)

[Tous les guides](../README.fr.md) · [page.mjs](page.mjs) · [page.test.mjs](page.test.mjs) · [template.html](template.html)

Un atelier d’impression associatif collecte des fonds pour acheter du papier et de l’encre. Adaptez sa page statique à votre projet et expliquez à quoi serviront les dons.

## Exécution locale

Lancez les commandes à la racine du dépôt. Node.js 24 LTS fonctionne sans paquet supplémentaire. Les démonstrations utilisent des données locales et ne nécessitent aucune clé API.

```sh
node guides/crypto-donations/page.mjs > preview.html
node --test guides/crypto-donations/page.test.mjs
```

Ouvrez `preview.html` en local. Le bouton affiche une explication sans ouvrir Pay. Modifiez le titre, le titre principal, le texte et `lang` dans `template.html`. Conservez le repère `<!-- action -->`. Adaptez les libellés des boutons dans `page.mjs` puis générez à nouveau le fichier.

## Ouvrir une vraie page de dons

Pay n’est pas disponible dans la Sandbox. Copiez le lien public de dons de votre compte dans `CRYPTANIO_DONATION_URL`. Utilisez l’adresse exacte `https://pay.cryptanio.com/d/<slug>` sans barre oblique finale, paramètres ni fragment. N’utilisez jamais de clé d’API ni de lien privé vers une facture.

```sh
node guides/crypto-donations/page.mjs --link > donate.html
```

Ouvrez `donate.html` en local. Le bouton mène désormais à la page publique de Pay. Comparez l’adresse, le bénéficiaire et les modes de paiement avec les paramètres de votre compte. N’envoyez pas de fonds. La commande crée seulement un fichier local, sans publier la page.

[Cryptanio Wiki · Comment recevoir des dons en cryptomonnaie directement sur votre portefeuille](https://cryptanio.com/fr/wiki/recevoir-dons-crypto-portefeuille/)
