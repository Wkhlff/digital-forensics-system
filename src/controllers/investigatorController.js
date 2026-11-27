import * as investigatorService from '../services/investigatorService.js';
import { parseObjectId } from '../validators/common.js';
import {
  parseInvestigatorQuery,
  validateCreateInvestigator,
  validateUpdateInvestigator
} from '../validators/investigatorValidator.js';

export async function getAllInvestigators(req, res, next) {
  try {
    const { filter, sort } = parseInvestigatorQuery(req.query);
    const data = await investigatorService.getAllInvestigators(filter, sort);

    res.status(200).json({
      success: true,
      message: 'Daftar investigator berhasil diambil.',
      total: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function getInvestigatorById(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await investigatorService.getInvestigatorById(id);

    res.status(200).json({
      success: true,
      message: 'Detail investigator berhasil diambil.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function createInvestigator(req, res, next) {
  try {
    const data = await investigatorService.createInvestigator(validateCreateInvestigator(req.body));

    res.status(201).json({
      success: true,
      message: 'Investigator berhasil ditambahkan.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function replaceInvestigator(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await investigatorService.updateInvestigator(id, validateCreateInvestigator(req.body));

    res.status(200).json({
      success: true,
      message: 'Investigator berhasil diperbarui.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function updateInvestigator(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await investigatorService.updateInvestigator(id, validateUpdateInvestigator(req.body));

    res.status(200).json({
      success: true,
      message: 'Investigator berhasil diperbarui.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteInvestigator(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await investigatorService.deleteInvestigator(id);

    res.status(200).json({
      success: true,
      message: 'Investigator berhasil dihapus.',
      data
    });
  } catch (error) {
    next(error);
  }
}
