const test = require("node:test");
const assert = require("node:assert/strict");

const {
    detectHeading,
    buildSections
} = require("../src/services/sectionService");

test("Detects numbered headings", () => {

    const result = detectHeading("1. Introduction");

    assert.equal(result.title, "1. Introduction");
    assert.equal(result.level, 1);
});

test("Detects subsection headings", () => {

    const result = detectHeading("2.1 Annual Leave");

    assert.equal(result.level, 2);
});

test("Detects nested subsection headings", () => {

    const result = detectHeading(
        "2.1.1 Medical Leave"
    );

    assert.equal(result.level, 3);
});

test("Detects uppercase headings", () => {

    const result = detectHeading(
        "TERMS AND CONDITIONS"
    );

    assert.equal(result.level, 1);
});

test("Detects chapter headings", () => {

    const result = detectHeading(
        "CHAPTER 1: GENERAL RULES"
    );

    assert.equal(result.level, 1);
});

test("Detects title-case headings", () => {

    const result = detectHeading(
        "Employee Benefits"
    );

    assert.equal(result.level, 1);
});

test("Ignores ordinary sentences", () => {

    const result = detectHeading(
        "Employees receive 18 days of paid annual leave."
    );

    assert.equal(result, null);
});

test("Ignores empty lines", () => {

    assert.equal(detectHeading(""), null);
    assert.equal(detectHeading("   "), null);
});

test("Detects correct section page ranges", async () => {

    const pages = [
        {
            pageNumber: 1,
            extractedText:
                "1. Introduction\nWelcome to the company."
        },
        {
            pageNumber: 2,
            extractedText:
                "This page contains additional information."
        },
        {
            pageNumber: 3,
            extractedText:
                "2. Employee Benefits\nEmployees receive paid leave."
        },
        {
            pageNumber: 4,
            extractedText:
                "3. Company Policies\nAll policies apply."
        }
    ];

    const sections = await buildSections(pages);

    assert.equal(sections.length, 3);

    assert.equal(sections[0].startPage, 1);
    assert.equal(sections[0].endPage, 2);

    assert.equal(sections[1].startPage, 3);
    assert.equal(sections[1].endPage, 3);

    assert.equal(sections[2].startPage, 4);
    assert.equal(sections[2].endPage, 4);
});

test("Parent section includes subsection pages", async () => {

    const pages = [
        {
            pageNumber: 1,
            extractedText:
                "1. Employee Benefits\nBenefits are listed below."
        },
        {
            pageNumber: 2,
            extractedText:
                "1.1 Annual Leave\nEmployees receive paid leave."
        },
        {
            pageNumber: 3,
            extractedText:
                "2. Company Rules\nRules apply to all employees."
        }
    ];

    const sections = await buildSections(pages);

    assert.equal(sections.length, 3);
    assert.equal(sections[0].endPage, 2);
    assert.equal(sections[1].level, 2);
});

test("Returns empty sections when no headings exist", async () => {

    const pages = [
        {
            pageNumber: 1,
            extractedText:
                "The cafeteria serves lunch at noon."
        }
    ];

    const sections = await buildSections(pages);

    assert.deepEqual(sections, []);
});