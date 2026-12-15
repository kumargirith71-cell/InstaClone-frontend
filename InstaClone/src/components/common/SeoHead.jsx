import { useEffect } from 'react';

function upsertMetaTag(attribute, key, content) {
  if (!content) return null;

  const selector = `meta[${attribute}="${key}"]`;
  let element = document.head.querySelector(selector);
  const existed = Boolean(element);
  const previousContent = element ? element.getAttribute('content') : null;

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);

  return () => {
    if (!existed) {
      element.remove();
    } else if (previousContent !== null) {
      element.setAttribute('content', previousContent);
    }
  };
}

function upsertCanonicalLink(href) {
  if (!href) return null;

  let element = document.head.querySelector('link[rel="canonical"]');
  const existed = Boolean(element);
  const previousHref = element ? element.getAttribute('href') : null;

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }

  element.setAttribute('href', href);

  return () => {
    if (!existed) {
      element.remove();
    } else if (previousHref !== null) {
      element.setAttribute('href', previousHref);
    }
  };
}

export function SeoHead({
  title,
  description,
  robots = 'index, follow',
  canonical,
  ogTitle,
  ogDescription,
  ogUrl,
  twitterTitle,
  twitterDescription,
  jsonLd,
}) {
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const cleanups = [];
    const previousTitle = document.title;

    if (title) {
      document.title = title;
      cleanups.push(() => {
        document.title = previousTitle;
      });
    }

    const origin = window.location.origin;
    const defaultUrl = `${origin}${window.location.pathname}${window.location.search}`;
    const resolvedCanonical = canonical
      ? canonical.startsWith('http')
        ? canonical
        : `${origin}${canonical.startsWith('/') ? canonical : `/${canonical}`}`
      : defaultUrl;
    const resolvedOgUrl = ogUrl
      ? ogUrl.startsWith('http')
        ? ogUrl
        : `${origin}${ogUrl.startsWith('/') ? ogUrl : `/${ogUrl}`}`
      : resolvedCanonical;

    const resolvedOgTitle = ogTitle || title;
    const resolvedOgDescription = ogDescription || description;
    const resolvedTwitterTitle = twitterTitle || resolvedOgTitle;
    const resolvedTwitterDescription = twitterDescription || resolvedOgDescription;

    const tagCleanups = [
      upsertMetaTag('name', 'description', description),
      upsertMetaTag('name', 'robots', robots),
      upsertCanonicalLink(resolvedCanonical),
      upsertMetaTag('property', 'og:title', resolvedOgTitle),
      upsertMetaTag('property', 'og:description', resolvedOgDescription),
      upsertMetaTag('property', 'og:url', resolvedOgUrl),
      upsertMetaTag('name', 'twitter:title', resolvedTwitterTitle),
      upsertMetaTag('name', 'twitter:description', resolvedTwitterDescription),
    ];

    tagCleanups.forEach((cleanup) => {
      if (cleanup) cleanups.push(cleanup);
    });

    const jsonLdSelector = 'script[type="application/ld+json"][data-seo-jsonld="true"]';
    const existingScript = document.head.querySelector(jsonLdSelector);

    if (serializedJsonLd) {
      const script = existingScript || document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-seo-jsonld', 'true');
      script.textContent = serializedJsonLd;

      if (!existingScript) {
        document.head.appendChild(script);
      }

      cleanups.push(() => {
        script.remove();
      });
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      for (let i = cleanups.length - 1; i >= 0; i -= 1) {
        cleanups[i]();
      }
    };
  }, [
    title,
    description,
    robots,
    canonical,
    ogTitle,
    ogDescription,
    ogUrl,
    twitterTitle,
    twitterDescription,
    serializedJsonLd,
  ]);

  return null;
}

export default SeoHead;
