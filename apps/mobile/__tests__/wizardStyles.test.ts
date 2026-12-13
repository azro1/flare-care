import fs from "fs";
import path from "path";
import { RADIUS, SPACING, TYPOGRAPHY } from "../designTokens";
import {
  HEADER_CHROME_ICON_SIZE,
  HELP_NAV_LINK_LABEL,
  REVIEW_GROUP_LINE_BELOW_ICON,
  TRACK_TILES,
} from "../lib/layoutConstants";

/**
 * Locked review layout for the Medications, Symptoms, and Wellbeing logs.
 * These tests fail when that layout moves. Update them only when the lock changes on purpose.
 */

const SUPPORT = "Take a moment to review your entries and make any changes before saving.";

function readScreen(fileName: string): string {
  return fs.readFileSync(path.join(__dirname, "..", "screens", fileName), "utf8");
}

function styleBlock(source: string, name: string): string {
  const match = source.match(new RegExp(`${name}:\\s*\\{([^}]*)\\}`));
  if (!match) {
    throw new Error(`Missing locked style ${name}`);
  }
  return match[1];
}

function functionBody(source: string, name: string): string {
  const start = source.indexOf(`function ${name}`);
  if (start < 0) {
    throw new Error(`Missing ${name}`);
  }
  const nextFunction = source.indexOf("\nfunction ", start + 1);
  const nextExport = source.indexOf("\nexport function ", start + 1);
  const ends = [nextFunction, nextExport].filter((index) => index > start);
  const end = ends.length ? Math.min(...ends) : source.length;
  return source.slice(start, end);
}

function jsxTag(source: string, startNeedle: string): string {
  const start = source.indexOf(startNeedle);
  if (start < 0) {
    throw new Error(`Missing ${startNeedle}`);
  }
  const end = source.indexOf("/>", start);
  if (end < 0) {
    throw new Error(`Unclosed tag at ${startNeedle}`);
  }
  return source.slice(start, end);
}

const medications = readScreen("MedicationTrackingWizardScreen.tsx");
const symptoms = readScreen("SymptomLogWizardScreen.tsx");
const wellbeing = readScreen("WellbeingWizardScreen.tsx");
const progressBar = fs.readFileSync(path.join(__dirname, "..", "components", "WizardProgressBar.tsx"), "utf8");

test("the shared sizes the three logs are built from stay put", () => {
  expect(SPACING.xxs).toBe(2);
  expect(SPACING.xs).toBe(4);
  expect(SPACING.md).toBe(12);
  expect(SPACING.lg).toBe(16);
  expect(SPACING.screen).toBe(16);
  expect(SPACING.section).toBe(26);
  expect(TYPOGRAPHY.fontSize.xs).toBe(12);
  expect(TYPOGRAPHY.fontSize.cardTitle).toBe(16);
  expect(TYPOGRAPHY.fontSize.screenTitle).toBe(24);
  expect(TRACK_TILES.disc).toBe(36);
  expect(TRACK_TILES.iconSize).toBe(18);
  expect(REVIEW_GROUP_LINE_BELOW_ICON).toBe(6);
  expect(HEADER_CHROME_ICON_SIZE).toBe(22);
  expect(HELP_NAV_LINK_LABEL.fontSize).toBe(16);
  expect(HELP_NAV_LINK_LABEL.lineHeight).toBe(20);
  expect(HELP_NAV_LINK_LABEL.textDecorationLine).toBe("underline");
  expect(RADIUS.button).toBe(16);
});

test("Medications review keeps three cards, the column weights, and the connector", () => {
  expect(medications).toContain("const REVIEW_MED_CARD_GAP = 14.5;");
  expect(medications).toContain("const REVIEW_MED_PAD_TOP = 17.5;");
  expect(medications).toContain("const REVIEW_MED_PAD_BOTTOM = 18;");
  expect(medications).toContain("const REVIEW_MED_LABEL_TO_CIRCLE = 11.5;");
  expect(medications).toContain("const REVIEW_MED_BELOW_CIRCLE = 20;");
  expect(medications).toContain("const REVIEW_MED_COLUMN_INSET = 10;");
  expect(medications).toContain("const REVIEW_MED_DOSE_FLEX = 0.85;");
  expect(medications).toContain("const REVIEW_MED_DATE_FLEX = 1.15;");
  expect(0.85 + 1.15 + 1).toBe(3);
  expect(SPACING.lg + SPACING.lg * 2).toBe(48);

  const sections = styleBlock(medications, "reviewSections");
  expect(sections).toContain("marginTop: SPACING.md + 2");
  expect(sections).toContain("gap: REVIEW_MED_CARD_GAP");
  expect(SPACING.md + 2).toBe(14);

  const card = styleBlock(medications, "reviewMedCard");
  expect(card).toContain("paddingTop: REVIEW_MED_PAD_TOP");
  expect(card).toContain("paddingBottom: REVIEW_MED_PAD_BOTTOM");
  expect(card).toContain("marginBottom: 0");

  const columns = styleBlock(medications, "reviewColumns");
  expect(columns).toContain("marginTop: REVIEW_MED_BELOW_CIRCLE");
  expect(columns).toContain("marginRight: REVIEW_MED_COLUMN_INSET");
  expect(styleBlock(medications, "reviewDoseColumn")).toContain("flex: REVIEW_MED_DOSE_FLEX");
  expect(styleBlock(medications, "reviewDateColumn")).toContain("flex: REVIEW_MED_DATE_FLEX");
  expect(styleBlock(medications, "reviewColumn")).toContain("flex: 1");
  expect(styleBlock(medications, "reviewDateGroupNudge")).toContain("marginLeft: SPACING.lg");
  expect(styleBlock(medications, "reviewTimeGroupNudge")).toContain("marginLeft: SPACING.lg * 2");

  const line = styleBlock(medications, "reviewConnector");
  expect(line).toContain("width: SPACING.xxs");
  expect(line).toContain("borderRadius: SPACING.xxs / 2");
  expect(line).toContain("top: TRACK_TILES.disc + REVIEW_GROUP_LINE_BELOW_ICON");
  expect(line).toContain("left: SPACING.screen + TRACK_TILES.disc / 2 - SPACING.xxs / 2");
  expect(SPACING.screen + TRACK_TILES.disc / 2 - SPACING.xxs / 2).toBe(33);
  expect(TRACK_TILES.disc + REVIEW_GROUP_LINE_BELOW_ICON).toBe(42);
  expect(styleBlock(medications, "reviewConnectorToNext")).toContain(
    "bottom: -(SPACING.section - REVIEW_GROUP_LINE_BELOW_ICON)",
  );
  expect(-(SPACING.section - REVIEW_GROUP_LINE_BELOW_ICON)).toBe(-20);
  expect(styleBlock(medications, "reviewConnectorLast")).toContain("bottom: 0");

  const review = functionBody(medications, "ReviewMedCard");
  expect(review).toContain("items.length > 1");
  expect(review).toContain("primaryAtOpacity(c.primary, 0.3)");
  expect(review).toContain('label: "Dose"');
  expect(review).toContain('label: "Date"');
  expect(review).toContain('label: "Time"');
  expect(review).toContain('size={TRACK_TILES.iconSize}');
  expect(review).toContain("backgroundColor: chip.circle");
  expect(review).not.toMatch(/#[0-9A-Fa-f]{3,8}/);
  expect(review.indexOf('label: "Dose"')).toBeLessThan(review.indexOf('label: "Date"'));
  expect(review.lastIndexOf('label: "Date"')).toBeGreaterThan(review.indexOf('label: "Dose"'));

  expect(jsxTag(medications, 'title="Missed medications"')).toContain("withDose={false}");
  expect(jsxTag(medications, 'title="NSAIDs"')).toContain("withDose");
  expect(jsxTag(medications, 'title="NSAIDs"')).not.toContain("withDose={false}");
  expect(jsxTag(medications, 'title="Antibiotics"')).toContain("withDose");
  expect(jsxTag(medications, 'title="Antibiotics"')).not.toContain("withDose={false}");

  expect(styleBlock(medications, "reviewPageSubtitle")).toContain("fontSize: TYPOGRAPHY.fontSize.cardTitle");
  expect(styleBlock(medications, "reviewPageSubtitle")).toContain("lineHeight: 20");
  expect(styleBlock(medications, "reviewIconLabel")).toContain("fontSize: TYPOGRAPHY.fontSize.xs");
  expect(styleBlock(medications, "reviewIconValue")).toContain("fontSize: TYPOGRAPHY.fontSize.cardTitle");
  expect(styleBlock(medications, "reviewIconValue")).toContain("lineHeight: 21");
  expect(styleBlock(medications, "reviewIconDisc")).toContain("width: TRACK_TILES.disc");
  expect(styleBlock(medications, "fixedFooter")).toContain("paddingVertical: SPACING.lg");
  expect(styleBlock(medications, "scrollContentReview")).toContain("paddingBottom: 0");
  expect(medications).toContain(SUPPORT);
  expect(medications).toContain('title={submitting ? "Saving..." : "Save log"}');
  expect(styleBlock(medications, "helpLinkText")).toContain("...HELP_NAV_LINK_LABEL");
});

test("Symptoms review stays one card, with a line only under Breakfast, Smoker, and Alcohol", () => {
  const sections = styleBlock(symptoms, "reviewSections");
  expect(sections).toContain("marginTop: SPACING.md + 3");
  expect(sections).not.toContain("gap:");
  expect(SPACING.md + 3).toBe(15);

  const card = styleBlock(symptoms, "reviewOneCard");
  expect(card).toContain("paddingTop: SPACING.lg");
  expect(card).toContain("paddingBottom: SPACING.lg");
  expect(card).toContain("marginBottom: 0");

  const line = styleBlock(symptoms, "reviewConnector");
  expect(line).toContain("width: SPACING.xxs");
  expect(line).toContain("borderRadius: SPACING.xxs / 2");
  expect(line).toContain("top: TRACK_TILES.disc + REVIEW_GROUP_LINE_BELOW_ICON");
  expect(line).toContain("bottom: 0");
  expect(symptoms).not.toContain("reviewConnectorToNext");
  expect(symptoms).not.toContain("reviewConnectorLast");

  const review = functionBody(symptoms, "ReviewIconSection");
  expect(review).toContain("if (connectorIcons?.length) return connectorIcons.includes(field.label);");
  expect(review).toContain("return index === 0;");
  expect(review).toContain("group.rest.length > 0");
  expect(review).toContain("primaryAtOpacity(c.primary, 0.3)");
  expect(review).toContain("!withIcon && Boolean(connectorIcons?.length) && styles.reviewIconValue");
  expect(review).toContain("styles.reviewIconSlot");
  expect(review).toContain("backgroundColor: chip.circle");
  expect(review).toContain("size={TRACK_TILES.iconSize}");
  expect(review).not.toMatch(/#[0-9A-Fa-f]{3,8}/);

  expect(jsxTag(symptoms, "title={SYMPTOM_WIZARD_SECTION_LABELS.duration}")).not.toContain("connector");
  expect(jsxTag(symptoms, "title={SYMPTOM_WIZARD_SECTION_LABELS.severity}")).not.toContain("connector");
  expect(jsxTag(symptoms, "title={SYMPTOM_WIZARD_SECTION_LABELS.bathroom}")).not.toContain("connector");
  expect(jsxTag(symptoms, "title={SYMPTOM_WIZARD_SECTION_LABELS.notes}")).not.toContain("connector");
  const lifestyle = jsxTag(symptoms, "title={SYMPTOM_WIZARD_SECTION_LABELS.lifestyle}");
  expect(lifestyle).toContain('connectorIcons={["Smoker", "Alcohol"]}');
  expect(lifestyle).not.toMatch(/(^|[^A-Za-z])connector([^A-Za-z]|$)/);
  const meals = jsxTag(symptoms, "title={SYMPTOM_WIZARD_SECTION_LABELS.meals}");
  expect(meals).toMatch(/(^|[^A-Za-z])connector([^A-Za-z]|$)/);
  expect(meals).not.toContain("connectorIcons");

  expect(styleBlock(symptoms, "reviewIconLabel")).toContain("fontSize: TYPOGRAPHY.fontSize.xs");
  expect(styleBlock(symptoms, "reviewIconValue")).toContain("fontSize: TYPOGRAPHY.fontSize.cardTitle");
  expect(styleBlock(symptoms, "reviewIconValue")).toContain("lineHeight: 21");
  expect(styleBlock(symptoms, "reviewPageSubtitle")).toContain("lineHeight: 20");
  expect(styleBlock(symptoms, "reviewIconSlot")).toContain("width: TRACK_TILES.disc");
  expect(styleBlock(symptoms, "fixedFooter")).toContain("paddingVertical: SPACING.lg");
  expect(symptoms).toContain("<Card noPadding style={styles.reviewOneCard}>");
  expect(symptoms).toContain(SUPPORT);
  expect(symptoms).toContain('title={submitting ? "Saving..." : "Save log"}');
});

test("Wellbeing review stays one card, with a circle on every row and no connector line", () => {
  const sections = styleBlock(wellbeing, "reviewSections");
  expect(sections).toContain("marginTop: SPACING.md + 3");
  expect(sections).not.toContain("gap:");

  const card = styleBlock(wellbeing, "reviewOneCard");
  expect(card).toContain("paddingTop: SPACING.lg");
  expect(card).toContain("paddingBottom: SPACING.lg");
  expect(card).toContain("marginBottom: 0");

  expect(wellbeing).not.toContain("reviewConnector");
  expect(wellbeing).not.toContain("connectorIcons");
  expect(wellbeing).not.toContain("reviewIconSlot");
  expect(wellbeing).not.toContain("primaryAtOpacity");

  const review = functionBody(wellbeing, "ReviewIconSection");
  expect(review).toContain("styles.reviewIconDisc");
  expect(review).toContain("backgroundColor: chip.circle");
  expect(review).toContain("size={TRACK_TILES.iconSize}");
  expect(review).not.toContain("connector");
  expect(review).not.toMatch(/#[0-9A-Fa-f]{3,8}/);

  expect(wellbeing).toContain('title="Feelings"');
  expect(wellbeing).toContain('title="IBD"');
  expect(wellbeing).toContain('title="Activities"');
  expect(wellbeing).toContain('title="Notes"');
  expect(styleBlock(wellbeing, "reviewIconLabel")).toContain("fontSize: TYPOGRAPHY.fontSize.xs");
  expect(styleBlock(wellbeing, "reviewIconValue")).toContain("fontSize: TYPOGRAPHY.fontSize.cardTitle");
  expect(styleBlock(wellbeing, "reviewPageSubtitle")).toContain("lineHeight: 20");
  expect(styleBlock(wellbeing, "fixedFooter")).toContain("paddingVertical: SPACING.lg");
  expect(wellbeing).toContain("<Card noPadding style={styles.reviewOneCard}>");
  expect(wellbeing).toContain(SUPPORT);
  expect(wellbeing).toContain('title={submitting ? "Saving..." : "Save log"}');
});

test("the bar at the top of each log stays the same height and uses the theme colours", () => {
  const track = styleBlock(progressBar, "track");
  expect(track).toContain("height: 4");
  expect(track).toContain("borderRadius: RADIUS.button");
  const fill = styleBlock(progressBar, "fill");
  expect(fill).toContain('height: "100%"');
  expect(progressBar).toContain("backgroundColor: c.inputBg");
  expect(progressBar).toContain("backgroundColor: c.primary");
  expect(medications).toContain("<WizardProgressBar");
  expect(symptoms).toContain("<WizardProgressBar");
  expect(wellbeing).toContain("<WizardProgressBar");
});
