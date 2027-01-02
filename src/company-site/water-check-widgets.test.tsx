import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "../i18n";
import WaterWidgets from "./water-check-widgets";

describe("Water Check widgets on the website", () => {
  it("pours into the big widget, cheers at the goal, and starts a new day after it", () => {
    render(<WaterWidgets kind="play" />);
    const bottle = screen.getByRole("button", { name: "+ Bottle" });
    expect(screen.getByRole("group", { name: /^Running\. 41\.3 oz of 81 oz today/ })).toBeInTheDocument();
    fireEvent.click(bottle);
    expect(screen.getByRole("group", { name: /58\.2 oz of 81 oz/ })).toBeInTheDocument();
    fireEvent.click(bottle);
    fireEvent.click(bottle);
    expect(screen.getByRole("group", { name: /81 oz of 81 oz/ })).toBeInTheDocument();
    expect(screen.getByRole("status")).not.toBeEmptyDOMElement();
    fireEvent.click(screen.getByRole("button", { name: "+ Glass" }));
    expect(screen.getByRole("group", { name: /8 oz of 81 oz/ })).toBeInTheDocument();
  });

  it("dresses the big widget in the sport picked beside it", () => {
    render(<WaterWidgets kind="play" />);
    fireEvent.click(screen.getByRole("button", { name: /^Swimming/ }));
    expect(screen.getByRole("group", { name: /^Swimming/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Swimming/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("names every widget on the wall", () => {
    render(<WaterWidgets kind="wall" />);
    expect(screen.getAllByRole("button")).toHaveLength(33);
    expect(screen.queryByText(/landing\./)).toBeNull();
  });
});
