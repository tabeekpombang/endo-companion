import { fireEvent, render } from "@testing-library/react-native";
import { TrackScreen } from "../TrackScreen";

jest.mock("@expo/vector-icons", () => ({
  Ionicons: () => null,
}));

jest.mock("../../api/checkIns", () => ({
  createCheckIn: jest.fn(),
  updateCheckIn: jest.fn(),
}));

describe("TrackScreen symptom choices", () => {
  const renderTrackScreen = async () =>
    await render(<TrackScreen onSaved={jest.fn()} onSignOut={jest.fn()} />);

  it("collapses and expands a symptom category", async () => {
    const { getByRole, queryByRole } = await renderTrackScreen();

    expect(getByRole("button", { name: "Pelvic pain" })).toBeTruthy();

    await fireEvent.press(
      getByRole("button", { name: "Collapse Pelvic and menstrual symptoms" }),
    );

    expect(queryByRole("button", { name: "Pelvic pain" })).toBeNull();
    expect(
      getByRole("button", { name: "Expand Pelvic and menstrual symptoms" }),
    ).toBeTruthy();

    await fireEvent.press(
      getByRole("button", { name: "Expand Pelvic and menstrual symptoms" }),
    );

    expect(getByRole("button", { name: "Pelvic pain" })).toBeTruthy();
  });

  it("toggles a symptom's selected state", async () => {
    const { getByRole } = await renderTrackScreen();

    const pelvicPain = getByRole("button", { name: "Pelvic pain" });
    expect(pelvicPain.props.accessibilityState?.selected).toBe(false);

    await fireEvent.press(pelvicPain);
    expect(getByRole("button", { name: "Pelvic pain" }).props.accessibilityState?.selected)
      .toBe(true);

    await fireEvent.press(getByRole("button", { name: "Pelvic pain" }));
    expect(getByRole("button", { name: "Pelvic pain" }).props.accessibilityState?.selected)
      .toBe(false);
  });

  it("filters symptoms and shows the matching category while searching", async () => {
    const { getByLabelText, getByRole, getByText, queryByText } = await renderTrackScreen();

    await fireEvent.changeText(getByLabelText("Search symptoms"), "dizz");

    expect(getByText("Neurological and general")).toBeTruthy();
    expect(getByRole("button", { name: "Dizziness" })).toBeTruthy();
    expect(queryByText("Pelvic and menstrual")).toBeNull();
  });
});
