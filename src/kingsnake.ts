export const questions=[
  "Can I see the well performance tests for Kingsnake 34-6? Check the document inventory for this well.",
  "What about the other wells in the Verde Gallup field? Show the number of well performance test reports for each well and cite one completed test per well.",
  "Yes, open and read those three example reports. What test was actually performed on each well? Show one measured result per well and cite the page.",
  "In the Ute 22-31 performance test report you just cited, what name, company, phone number and email are printed in the sign-off? Cite that report.",
  "Draft an unsent email to Jason asking whether his team ran any performance tests on Kingsnake 34-6. If so, ask when and request the reports. Leave To blank for review."
] as const
export const subject="Question: performance tests on Kingsnake 34-6"

// Counts come from classified inventory. Levels are from page 1 of one PDF per peer.
export const reports=[
  {
    "title": "Prairie Falcon 19-1 fluid level 5-7-15.pdf",
    "well": "Prairie Falcon 19-1",
    "count": 11,
    "level": 2497
  },
  {
    "title": "Prairie Falcon 19-2917 fluid level 2-4-16.pdf",
    "well": "Prairie Falcon 19-2917",
    "count": 6,
    "level": 2592
  },
  {
    "title": "UTE 22-31 fluid level 12-16-15.pdf",
    "well": "Ute 22-31",
    "count": 6,
    "level": 2285
  }
] as const
export type Report=typeof reports[number]
export const citedReport=reports[2]
export const draft = `Hi Jason,

I'm reviewing the well files for Kingsnake 34-6. I came across the Walsh Engineering Fluid Shots report for Ute 22-31 that carries your sign-off (${citedReport.title}).

Did your team run any performance tests on Kingsnake 34-6? If so:
1. When were they run?
2. Could you send me the reports?

If no tests were run on that well, a quick reply saying so would also help.

Thank you,`
