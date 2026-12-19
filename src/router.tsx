import React, { createContext, useContext, useState, useEffect } from 'react';

interface RouterContextType {
  path: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextType>({
  path: '/',
  navigate: () => {},
});

function matchPath(pattern: string, currentPath: string): { matched: boolean; params: Record<string, string> } {
  const cleanPattern = pattern === '/' ? '/' : pattern.replace(/\/+$/, '');
  const cleanCurrent = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');

  if (cleanPattern === cleanCurrent) {
    return { matched: true, params: {} };
  }

  const patternParts = cleanPattern.split('/').filter(Boolean);
  const currentParts = cleanCurrent.split('/').filter(Boolean);

  if (patternParts.length !== currentParts.length) {
    return { matched: false, params: {} };
  }

  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    const pPart = patternParts[i];
    const cPart = decodeURIComponent(currentParts[i]);
    if (pPart.startsWith(':')) {
      params[pPart.slice(1)] = cPart;
    } else if (pPart !== cPart) {
      return { matched: false, params: {} };
    }
  }
  return { matched: true, params };
}

export function BrowserRouter({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState<string>(window.location.pathname || '/');

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (to: string) => {
    window.history.pushState({}, '', to);
    setPath(to);
  };

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function MemoryRouter({
  initialEntries = ['/'],
  children,
}: {
  initialEntries?: string[];
  children: React.ReactNode;
}) {
  const [path, setPath] = useState<string>(initialEntries[0] || '/');
  const navigate = (to: string) => setPath(to);

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useParams<T extends Record<string, string> = Record<string, string>>(): T {
  const { path } = useContext(RouterContext);
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'breed' && parts[1]) {
    return { name: decodeURIComponent(parts[1]) } as unknown as T;
  }
  return {} as T;
}

export function Routes({ children }: { children: React.ReactNode }) {
  const { path } = useContext(RouterContext);
  const childArray = React.Children.toArray(children) as React.ReactElement<{
    path?: string;
    element: React.ReactNode;
  }>[];

  for (const child of childArray) {
    if (child.props.path && child.props.path !== '*') {
      const result = matchPath(child.props.path, path);
      if (result.matched) {
        return <>{child.props.element}</>;
      }
    }
  }

  const fallback = childArray.find((child) => child.props.path === '*');
  return fallback ? <>{fallback.props.element}</> : null;
}

export function Route({ element }: { path: string; element: React.ReactNode }) {
  return <>{element}</>;
}

export function useNavigate() {
  const { navigate } = useContext(RouterContext);
  return navigate;
}

export function Link({
  to,
  className,
  children,
}: {
  to: string;
  className?: string;
  children: React.ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <a
      href={to}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

export function NavLink({
  to,
  className,
  children,
}: {
  to: string;
  end?: boolean;
  className?: string | ((props: { isActive: boolean }) => string);
  children: React.ReactNode;
}) {
  const { path } = useContext(RouterContext);
  const isActive = path === to;
  const resolvedClass =
    typeof className === 'function' ? className({ isActive }) : className;
  const navigate = useNavigate();

  return (
    <a
      href={to}
      className={resolvedClass}
      onClick={(e) => {
        e.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}