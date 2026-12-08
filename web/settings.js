export default {
  "controls": [
    {
      "name": "mode",
      "label": "Receiving snapshot",
      "value": "partial",
      "options": [
        [
          "partial",
          "Partial receipt"
        ],
        [
          "received",
          "Additional delivery"
        ]
      ]
    },
    {
      "name": "tolerance",
      "label": "Tolerance in basis points",
      "value": 0,
      "min": 0,
      "max": 500
    }
  ],
  "view": "side",
  "chart": "bars",
  "download": "invoice-decisions"
};
