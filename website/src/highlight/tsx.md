# Highlight Test - TSX

```tsx
// line comment
/* block comment */
import React, {
    createContext,
    forwardRef,
    lazy,
    memo,
    Suspense,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useReducer,
    useRef,
    useState,
    type FC,
    type PropsWithChildren,
    type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import * as Icons from "./icons.tsx";
import styles from "./App.module.css";

const LazyPage = lazy(() => import("./Page.tsx"));

// props and generics
export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary";
    icon?: ReactNode;
};

interface ListProps<T> {
    items: readonly T[];
    renderItem: (item: T, index: number) => ReactNode;
    keyOf?: (item: T, index: number) => React.Key;
}

// generic component (trailing comma to disambiguate from JSX)
export function List<T,>({ items, renderItem, keyOf = (_, i) => i }: ListProps<T>) {
    return (
        <ul className="list">
            {items.map((item, i) => (
                <li key={keyOf(item, i)}>{renderItem(item, i)}</li>
            ))}
        </ul>
    );
}

const Generic = <T extends object>(props: { value: T }) => <pre>{JSON.stringify(props.value)}</pre>;

// forwardRef + memo
export const Button = memo(
    forwardRef<HTMLButtonElement, ButtonProps>(function Button(
        { variant = "primary", icon, children, ...rest },
        ref,
    ) {
        return (
            <button ref={ref} data-variant={variant} aria-label="button" {...rest}>
                {icon && <span className={styles.icon}>{icon}</span>}
                {children}
            </button>
        );
    }),
);

// context
type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);

export const ThemeProvider: FC<PropsWithChildren> = ({ children }) => {
    const [theme, setTheme] = useState<Theme>("dark");
    const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
    const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) {
        throw new Error("useTheme must be used inside ThemeProvider");
    }
    return ctx;
}

// reducer with discriminated union
type State = { count: number; status: "idle" | "loading" };
type Action =
    | { type: "increment"; by?: number }
    | { type: "reset" }
    | { type: "status"; status: State["status"] };

function reducer(state: State, action: Action): State {
    switch (action.type) {
        case "increment":
            return { ...state, count: state.count + (action.by ?? 1) };
        case "reset":
            return { ...state, count: 0 };
        case "status":
            return { ...state, status: action.status };
    }
}

// main component
export default function App(): React.JSX.Element {
    const [state, dispatch] = useReducer(reducer, { count: 0, status: "idle" });
    const inputRef = useRef<HTMLInputElement>(null);
    const { theme, toggle } = useTheme();
    const [text, setText] = useState("");

    useEffect(() => {
        inputRef.current?.focus();
        const id = setInterval(() => dispatch({ type: "increment" }), 1000);
        return () => clearInterval(id);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setText(e.target.value);
    };

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = async (e) => {
        e.preventDefault();
        await fetch(`/api/submit?text=${encodeURIComponent(text)}`, { method: "POST" });
    };

    return (
        <>
            {/* JSX comment */}
            <header className={`header header--${theme}`} style={{ padding: 8, color: "red" }}>
                <h1 title='single quoted'>Hello, {text || "world"}!</h1>
                <Icons.Logo width={24} height={24} />
                <svg viewBox="0 0 10 10" xmlns:xlink="http://www.w3.org/1999/xlink">
                    <circle cx="5" cy="5" r="4" strokeWidth={1} />
                </svg>
            </header>

            <form onSubmit={handleSubmit}>
                <label htmlFor="text">
                    Text &amp; more &nbsp; &#169; &#x1F600;
                </label>
                <input
                    id="text"
                    ref={inputRef}
                    type="text"
                    value={text}
                    onChange={handleChange}
                    disabled={state.status === "loading"}
                    required
                />
                <Button type="submit" variant="secondary" icon={<Icons.Send />}>
                    Submit
                </Button>
            </form>

            <p>
                Count: <strong>{state.count}</strong>
                {state.count > 10 ? <em>big</em> : <small>small</small>}
                {state.count % 2 === 0 && <span>even</span>}
            </p>

            <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
            <button onClick={toggle}>Theme: {theme}</button>

            <List items={["a", "b", "c"] as const} renderItem={(s) => <code>{s.toUpperCase()}</code>} />
            <Generic<{ a: number }> value={{ a: 1 }} />

            <Suspense fallback={<div className="spinner">Loading...</div>}>
                <LazyPage />
            </Suspense>

            <React.Fragment key="frag">
                <br />
                <hr />
            </React.Fragment>

            {createPortal(<div role="dialog" aria-modal="true" />, document.body)}

            <custom-element some-attr="value"></custom-element>
            <svg:rect />
        </>
    );
}

// class component
type ErrorBoundaryState = { error?: Error };
export class ErrorBoundary extends React.Component<PropsWithChildren<{ fallback: ReactNode }>, ErrorBoundaryState> {
    override state: ErrorBoundaryState = {};

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { error };
    }

    override componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error(error, info.componentStack);
    }

    override render() {
        return this.state.error ? this.props.fallback : this.props.children;
    }
}

// non-JSX TS constructs inside a TSX file
const casted = document.body as HTMLElement;
const satisfied = { theme: "dark" } satisfies { theme: Theme };
enum Size { Small = "sm", Large = "lg" }
declare module "*.svg" {
    const Component: FC<React.SVGProps<SVGSVGElement>>;
    export default Component;
}
```
