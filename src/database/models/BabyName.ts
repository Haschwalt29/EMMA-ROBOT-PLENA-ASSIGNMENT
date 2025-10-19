import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../../config/db';

interface BabyNameAttributes {
  id: number;
  name: string;
  sex: string;
  source: string;
  sync_status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface BabyNameCreationAttributes extends Optional<BabyNameAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class BabyName extends Model<BabyNameAttributes, BabyNameCreationAttributes> implements BabyNameAttributes {
  public id!: number;
  public name!: string;
  public sex!: string;
  public source!: string;
  public sync_status!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

BabyName.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 255]
      }
    },
    sex: {
      type: DataTypes.STRING(10),
      allowNull: false,
      validate: {
        notEmpty: true,
        isIn: [['M', 'F', 'Male', 'Female']]
      }
    },
    source: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'Kaggle-BabyNames2025',
      validate: {
        notEmpty: true
      }
    },
    sync_status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'synced', 'failed']]
      }
    }
  },
  {
    sequelize,
    modelName: 'BabyName',
    tableName: 'baby_names',
    timestamps: true,
    indexes: [
      {
        fields: ['name']
      },
      {
        fields: ['sex']
      },
      {
        fields: ['source']
      },
      {
        fields: ['name', 'sex']
      }
    ]
  }
);

export default BabyName;
