export type OcrExample = {
  title: string;
  text: string;
  expectedAmount: number;
  expectedMerchant: string;
  expectedDate: string;
};

export const ocrExamples: OcrExample[] = [
  {
    title: 'Cafe receipt',
    text: 'LUNA CAFE\n04/08/2026\nTotal $42.50\nThank you for visiting',
    expectedAmount: 42.5,
    expectedMerchant: 'Luna Cafe',
    expectedDate: '2026-04-08T00:00:00.000Z',
  },
  {
    title: 'Ride receipt',
    text: 'RideFlow\n05 Apr 2026\nAMOUNT 88.20\nTrip complete',
    expectedAmount: 88.2,
    expectedMerchant: 'RideFlow',
    expectedDate: '2026-04-05T00:00:00.000Z',
  },
  {
    title: 'Subscription invoice',
    text: 'CloudStack invoice\n2026-04-03\nTOTAL: 210.45 USD',
    expectedAmount: 210.45,
    expectedMerchant: 'CloudStack',
    expectedDate: '2026-04-03T00:00:00.000Z',
  },
];
