const { getPrediction, getMetrics } = require('../services/predict.service');

exports.predictDiseaseProgression = async (req, res) => {
    try {
        const { input, algorithm } = req.body;

        if (!input || !algorithm) {
            return res.status(400).json({ error: "input and algorithm are required" });
        }

        const { Tremor_Severity, Motor_Function, Speech_Difficulty, Balance_Problems } = input;
        if (Tremor_Severity === undefined || Motor_Function === undefined || Speech_Difficulty === undefined || Balance_Problems === undefined) {
             return res.status(400).json({ error: "Four basic symptom features (Tremor_Severity, Motor_Function, Speech_Difficulty, Balance_Problems) are required." });
        }

        const result = await getPrediction(input, algorithm);
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getModelMetrics = async (req, res) => {
    try {
        const result = await getMetrics();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
