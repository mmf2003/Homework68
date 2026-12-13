import {
    getHealthStatus,
    getReadinessStatus,
    getSystemStatus,
} from "../services/systemService.js";

export function getHealth(req, res) {
    return res.status(200).json({
        success: true,
        ...getHealthStatus(),
    });
}

export async function getReadiness(req, res, next) {
    try {
        const result = await getReadinessStatus();

        return res.status(result.ready ? 200 : 503).json({
            success: result.ready,
            ...result,
        });
    } catch (error) {
        next(error);
    }
}

export async function getSystemInformation(req, res, next) {
    try {
        const result = await getSystemStatus();

        return res.status(200).json({
            success: true,
            data: result,
        });
    } catch (error) {
        next(error);
    }
}
