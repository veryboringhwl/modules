import { ScrollableContainer } from "../components/app.ts";
import { Registry } from "../core/registry.ts";
import { useRegistry } from "../hooks/useRegistry.ts";
import { React } from "../libs/react.ts";

export function NavLinks({ registry }: { registry: Registry<React.ReactNode> }) {
  return (
    <ScrollableContainer className="navlinks-scrollable_container" onlyHorizontalWheel>
      {useRegistry(registry)}
    </ScrollableContainer>
  );
}

export function PlaybarButtons({ registry }: { registry: Registry<React.ReactNode> }) {
  return <>{useRegistry(registry)}</>;
}

export function PlaybarWidgets({ registry }: { registry: Registry<React.ReactNode> }) {
  return <>{useRegistry(registry)}</>;
}

export function TopbarLeftButtons({ registry }: { registry: Registry<React.ReactNode> }) {
  return <>{useRegistry(registry)}</>;
}

export function TopbarRightButtons({ registry }: { registry: Registry<React.ReactNode> }) {
  return <>{useRegistry(registry).toReversed()}</>;
}

export function SettingsSections({ registry }: { registry: Registry<React.ReactNode> }) {
  return <>{useRegistry(registry)}</>;
}

export function RootChildren({ registry }: { registry: Registry<React.ReactNode> }) {
  return <>{useRegistry(registry)}</>;
}

export function MultiProvider({
  registry,
  children
}: {
  registry: Registry<React.ReactNode>;
  children?: React.ReactNode;
}) {
  const registered = useRegistry(registry) as readonly React.ReactElement[];

  return registered.reduceRight(
    (acc: React.ReactElement, element: React.ReactElement) =>
      React.cloneElement(element, undefined, acc),
    React.createElement(React.Fragment, undefined, children)
  );
}
