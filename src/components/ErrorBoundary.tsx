import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  fallbackDescription?: string;
  inline?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary capturó un error en la interfaz:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const title = this.props.fallbackTitle ?? 'Ocurrió un problema inesperado al cargar la tienda';
    const description =
      this.props.fallbackDescription ??
      'Puedes recargar la página para volver a intentarlo. Tu pedido guardado en este navegador se conserva.';

    return (
      <div
        className={this.props.inline ? 'empty-state' : 'container'}
        role="alert"
        style={this.props.inline ? undefined : { paddingBlock: '64px', textAlign: 'center' }}
      >
        <div className="empty-state">
          <h2>{title}</h2>
          <p>{description}</p>
          <button
            type="button"
            className="button button-primary"
            onClick={() => window.location.reload()}
          >
            Recargar página
          </button>
        </div>
      </div>
    );
  }
}
