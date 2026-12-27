import { NextFunction, Request, Response } from 'express';
import { faker } from '@faker-js/faker';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { total, items } = req.body;

    const products = await Product.find({ _id: { $in: items } });

    if (products.length !== items.length) {
      throw new BadRequestError('Некоторые товары не найдены');
    }

    if (products.some((p) => p.price === null)) {
      throw new BadRequestError('Некоторые товары недоступны для продажи');
    }

    const calculatedTotal = products.reduce((sum, p) => sum + (p.price as number), 0);
    if (calculatedTotal !== total) {
      throw new BadRequestError(
        'Сумма заказа не совпадает со стоимостью товаров',
      );
    }

    return res.status(201).send({ id: faker.string.uuid(), total });
  } catch (err) {
    return next(err);
  }
};

export default createOrder;
