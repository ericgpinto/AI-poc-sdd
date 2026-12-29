import { Component, type ReactNode } from "react";

const SCREEN_ERROR_MESSAGE =
  "Não foi possível exibir esta tela. Recarregue a página para tentar novamente.";

interface ScreenErrorBoundaryProps {
  children: ReactNode;
}

interface ScreenErrorBoundaryState {
  hasError: boolean;
}

export class ScreenErrorBoundary extends Component<
  ScreenErrorBoundaryProps,
  ScreenErrorBoundaryState
> {
  override state: ScreenErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ScreenErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <p role="alert" className="text-red-800">
        {SCREEN_ERROR_MESSAGE}
      </p>
    );
  }
}
