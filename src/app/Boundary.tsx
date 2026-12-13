import { Component, type ReactNode } from "react";
export class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <section role="alert">
        Unable to load this view. Check browser storage and connection.{" "}
        <a href="/app">Return home</a>
      </section>
    ) : (
      this.props.children
    );
  }
}
