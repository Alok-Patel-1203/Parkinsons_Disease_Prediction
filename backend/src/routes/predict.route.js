const express = require('express');
const router = express.Router();
const { predictDiseaseProgression, getModelMetrics } = require("../controller/predict.controller");

router.post("/predict", predictDiseaseProgression);
router.get("/metrics", getModelMetrics);

module.exports = router;
