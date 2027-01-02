---
title: TEI Publisher 11.1.0
lead: Minor release with a new ODD editor – new interface for schema and processing models customization
author: Magdalena Turska
date: 2027-01-02
tags:
  - tei-publisher
  - release
coverImage: ivy-door-eugenia-pankiv.jpg
coverImageCredits: 'Photo by <a href="https://unsplash.com/@eugenivy_now?utm_source=unsplash&amp;utm_medium=referral&amp;utm_content=creditCopyText">Eugenia Pan&#39;kiv</a> on <a href="https://unsplash.com/photos/ivy-on-stone-wall-and-door-B8zfbse7mOc?utm_source=unsplash&amp;utm_medium=referral&amp;utm_content=creditCopyText">Unsplash</a>'
---

This minor release is a first taste of multiple new features we are currently working on. The new ODD editor component not only replaces the previous version dating back to 2018, but also introduces the support for schema editing with an intuitive graphic interface. 

An overhaul of the configuration defaults was provided in line with the recent eXist-db recommendations. A number of smaller fixes and optimizations was also included.

## New ODD interface with schema editing

For ODDs that include both processing models and schema customizations it can be difficult to follow the XML source – the new editor allows switching between the `Processing` and `Schema` tabs with ease, providing an intuitive overview at a glance. We are sure this feature will be useful not only for developers but also for didactic purposes.

<style>
#odd-editor-carousel {
  background: #eef0f2;
  border: 1px solid #dee2e6;
  border-radius: .5rem;
  overflow: hidden;
}
#odd-editor-carousel .carousel-item img {
  height: 440px;
  width: 100%;
  object-fit: contain;
  padding: 1.5rem 1.5rem 2.5rem;
  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, .18));
}
#odd-editor-carousel .carousel-caption {
  position: static;
  height: 5rem;
  padding: .75rem 15% 0;
  background: #fff;
  border-top: 1px solid #dee2e6;
  color: var(--color-4);
}
#odd-editor-carousel .carousel-caption h5 {
  margin: 0 0 .25rem;
  font-size: 1.1rem;
}
#odd-editor-carousel .carousel-caption p {
  margin: 0;
}
#odd-editor-carousel .carousel-indicators {
  bottom: 5rem;
  margin-bottom: .6rem;
}
#odd-editor-carousel .carousel-control-prev,
#odd-editor-carousel .carousel-control-next {
  bottom: 5rem;
  width: 10%;
}
@media (max-width: 576px) {
  #odd-editor-carousel .carousel-item img { height: 320px; }
}
</style>
<div class="mb-4">
  <div id="odd-editor-carousel" class="carousel carousel-dark slide" data-bs-ride="carousel">
    <div class="carousel-indicators">
      <button type="button" data-bs-target="#odd-editor-carousel" data-bs-slide-to="0" class="active" aria-current="true" aria-label="Schema view"></button>
      <button type="button" data-bs-target="#odd-editor-carousel" data-bs-slide-to="1" aria-label="Processing view"></button>
    </div>
    <div class="carousel-inner">
      <div class="carousel-item active">
        <img src="/img/odd-editor-schema.png" class="d-block" alt="Schema view of the new ODD editor">
        <div class="carousel-caption">
          <h5>Schema</h5>
          <p>Modules, classes, elements and attributes, at a glance</p>
        </div>
      </div>
      <div class="carousel-item">
        <img src="/img/odd-editor-pm.png" class="d-block" alt="Processing view of the new ODD editor">
        <div class="carousel-caption">
          <h5>Processing</h5>
          <p>Processing models overview for the app element</p>
        </div>
      </div>
    </div>
    <button class="carousel-control-prev" type="button" data-bs-target="#odd-editor-carousel" data-bs-slide="prev">
      <span class="carousel-control-prev-icon" aria-hidden="true"></span>
      <span class="visually-hidden">Previous</span>
    </button>
    <button class="carousel-control-next" type="button" data-bs-target="#odd-editor-carousel" data-bs-slide="next">
      <span class="carousel-control-next-icon" aria-hidden="true"></span>
      <span class="visually-hidden">Next</span>
    </button>
  </div>
</div>

## Compatibility note

We recommend upgrading eXist to the recently released version 6.4.2 and observing the [best practice](https://exist-db.org/exist/apps/doc/security-defaults) for running eXist in production.

Applications created with this new version will accept Roaster lines 1.x.x and 2.x.x and benefit from compatibility adjustments for eXist-db 7.x.x.

Application controllers now have more constrained default behaviour: reject certain REST server parameters and limit forwards of stored resources to read methods (GET/HEAD/OPTIONS). Docker images apply the hardened eXist configuration: REST directory listing hidden, XQuery and XUpdate submission disabled, RESTXQ off. 

We strongly recommend keeping your applications updated in line with the TEI Publisher/Jinks releases. With the Jinks application manager this should be an entirely straightforward task. If you're still running an earlier TEI Publisher codebase, please apply relevant patches manually. 

## Overlap with OPM

The ODD editing feature is reusing components developed for the OPM, another e-editiones initiative. The two development efforts are conceptually siblings, and OPM and TEI Publisher can be used in parallel, or to complement each other.

## Support

Multiple patches and fixes were generously provided by volunteers. Our heartfelt thanks go to eXist-db's core development team.

Please note that e-editiones is a non-profit association, relying on membership to support our initiatives in providing new features, and maintaining the software. Please consider [becoming a member](/pages/how-to-become-a-member/).

[Join e-editiones](/join) and follow us on [Mastodon](https://social.e-editiones.org/@eeditiones), [LinkedIn](https://www.linkedin.com/company/e-editiones/), [BlueSky](https://bsky.app/profile/e-editiones.bsky.social) and [Instagram](https://www.instagram.com/eeditiones/) for updates.