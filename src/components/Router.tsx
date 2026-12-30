import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { SITE_URL, getRouteMeta } from '../data/seo';

interface RouterContextValue {
  pathname: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  navigate: () => {},
});

function normalizePath(path: string): string {
  const clean = path.split('?')[0].split('#')[0] || '/';
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean;
}

function setMetaTag(selector: string, attribute: string, value: string, createFn: () => HTMLMetaElement) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = createFn();
    document.head.appendChild(el);
  }
  el.setAttribute(attribute, value);
}

function updateDocumentSeo(pathname: string) {
  const meta = getRouteMeta(pathname);
  const fullUrl = `${SITE_URL}${meta.path === '/' ? '/' : meta.path}`;

  document.title = meta.title;

  setMetaTag('meta[name="description"]', 'content', meta.description, () => {
    const m = document.createElement('meta');
    m.name = 'description';
    return m;
  });
  setMetaTag('meta[property="og:title"]', 'content', meta.title, () => {
    const m = document.createElement('meta');
    m.setAttribute('property', 'og:title');
    return m;
  });
  setMetaTag('meta[property="og:description"]', 'content', meta.description, () => {
    const m = document.createElement('meta');
    m.setAttribute('property', 'og:description');
    return m;
  });
  setMetaTag('meta[property="og:url"]', 'content', fullUrl, () => {
    const m = document.createElement('meta');
    m.setAttribute('property', 'og:url');
    return m;
  });
  setMetaTag('meta[name="twitter:title"]', 'content', meta.title, () => {
    const m = document.createElement('meta');
    m.name = 'twitter:title';
    return m;
  });
  setMetaTag('meta[name="twitter:description"]', 'content', meta.description, () => {
    const m = document.createElement('meta');
    m.name = 'twitter:description';
    return m;
  });

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = fullUrl;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState<string>(() => normalizePath(window.location.pathname));

  useEffect(() => {
    updateDocumentSeo(pathname);
  }, [pathname]);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const target = normalizePath(to);
    if (target === normalizePath(window.location.pathname) && !to.includes('#')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (options?.replace) {
      window.history.replaceState({}, '', to);
    } else {
      window.history.pushState({}, '', to);
    }
    setPathname(target);

    if (to.includes('#')) {
      const id = to.split('#')[1];
      window.requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, []);

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
