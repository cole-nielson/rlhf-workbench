import { Component, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-[50vh] px-4">
          <Card className="max-w-md w-full text-center !p-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-500/15 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <h2 className="text-lg font-semibold text-gray-100 mb-2">
              Something went wrong
            </h2>
            <p className="text-sm text-gray-400 mb-6 leading-relaxed">
              This section hit an unexpected error. Try refreshing the page.
            </p>
            <Button variant="primary" size="md" onClick={this.handleReload}>
              Reload
            </Button>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export { ErrorBoundary };
