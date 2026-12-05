import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import Products from '../models/product';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const items = await Products.find({});
    return res.send({ items, total: items.length });
  } catch (err) {
    return next(err);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const {
      title, image, category, description, price,
    } = req.body;

    const product = await Products.create({
      title,
      image,
      category,
      description,
      price: price ?? null,
    });

    return res.status(201).send(product);
  } catch (err) {
    if (err instanceof MongooseError.ValidationError) {
      return next(new BadRequestError(err.message));
    }
    if (err instanceof Error && err.message.includes('E11000')) {
      return next(
        new ConflictError('Товар с таким заголовком уже существует'),
      );
    }
    return next(err);
  }
};
