"use client";

import React from "react";

interface ErrorBoundaryState {
    hasError: boolean;
    message: string;
}

const ERROR_COPY: Record<string, { title: string; body: string; reload: string; fallback: string }> = {
    es: {
        title: "Algo salió mal",
        body: "No pudimos completar esta operación. Puedes recargar la página para continuar.",
        reload: "Recargar",
        fallback: "Error inesperado",
    },
    en: {
        title: "Something went wrong",
        body: "We could not complete this action. Reload the page to continue.",
        reload: "Reload",
        fallback: "Unexpected error",
    },
    de: {
        title: "Etwas ist schiefgelaufen",
        body: "Diese Aktion konnte nicht abgeschlossen werden. Lade die Seite neu, um fortzufahren.",
        reload: "Neu laden",
        fallback: "Unerwarteter Fehler",
    },
    pl: {
        title: "Coś poszło nie tak",
        body: "Nie udało się ukończyć tej operacji. Odśwież stronę, aby kontynuować.",
        reload: "Odśwież",
        fallback: "Nieoczekiwany błąd",
    },
    pt: {
        title: "Algo correu mal",
        body: "Não foi possível concluir esta operação. Recarrega a página para continuar.",
        reload: "Recarregar",
        fallback: "Erro inesperado",
    },
    ru: {
        title: "Что-то пошло не так",
        body: "Не удалось выполнить операцию. Перезагрузите страницу, чтобы продолжить.",
        reload: "Перезагрузить",
        fallback: "Непредвиденная ошибка",
    },
    uk: {
        title: "Щось пішло не так",
        body: "Не вдалося виконати операцію. Перезавантажте сторінку, щоб продовжити.",
        reload: "Перезавантажити",
        fallback: "Несподівана помилка",
    },
};

function getActiveErrorCopy() {
    if (typeof window !== "undefined") {
        try {
            const lang = window.localStorage.getItem("juegitos-lang");
            if (lang && ERROR_COPY[lang]) return ERROR_COPY[lang];
        } catch {
            // Ignore storage access errors and fall back to Spanish.
        }
    }
    return ERROR_COPY.es;
}

export class ErrorBoundary extends React.Component<
    { children: React.ReactNode },
    ErrorBoundaryState
> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false, message: "" };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return {
            hasError: true,
            message: error?.message || getActiveErrorCopy().fallback,
        };
    }

    componentDidCatch(error: Error) {
        console.error("App ErrorBoundary caught:", error);
    }

    render() {
        if (this.state.hasError) {
            const copy = getActiveErrorCopy();
            return (
                <div className="min-h-[60vh] flex items-center justify-center p-6">
                    <div className="max-w-md w-full rounded-3xl border p-6 text-center bg-white/90 text-neutral-900 shadow-sm space-y-3">
                        <h2 className="text-lg font-bold">{copy.title}</h2>
                        <p className="text-xs text-neutral-600 leading-relaxed">
                            {copy.body}
                        </p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="inline-flex items-center justify-center rounded-xl bg-neutral-900 text-white px-4 py-2 text-xs font-bold cursor-pointer hover:opacity-90"
                        >
                            {copy.reload}
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}
