import * as caseService from '../services/caseService.js';
import { parseObjectId } from '../validators/common.js';
import {
  parseCaseQuery,
  validateCreateCase,
  validateUpdateCase
} from '../validators/caseValidator.js';

export async function getAllCases(req, res, next) {
  try {
    const { filter, sort } = parseCaseQuery(req.query);
    const data = await caseService.getAllCases(filter, sort);

    res.status(200).json({
      success: true,
      message: 'Daftar kasus berhasil diambil.',
      total: data.length,
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function getCaseById(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await caseService.getCaseById(id);

    res.status(200).json({
      success: true,
      message: 'Detail kasus berhasil diambil.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function createCase(req, res, next) {
  try {
    const data = await caseService.createCase(validateCreateCase(req.body));

    res.status(201).json({
      success: true,
      message: 'Kasus berhasil ditambahkan.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function replaceCase(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await caseService.updateCase(id, validateCreateCase(req.body));

    res.status(200).json({
      success: true,
      message: 'Kasus berhasil diperbarui.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCase(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await caseService.updateCase(id, validateUpdateCase(req.body));

    res.status(200).json({
      success: true,
      message: 'Kasus berhasil diperbarui.',
      data
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCase(req, res, next) {
  try {
    const id = parseObjectId(req.params.id);
    const data = await caseService.deleteCase(id);

    res.status(200).json({
      success: true,
      message: 'Kasus berhasil dihapus.',
      data
    });
  } catch (error) {
    next(error);
  }
}
