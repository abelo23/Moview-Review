const { DataTypes } = require('sequelize');

module.exports = (sequelize) => { 
  const Movie = sequelize.define('Movie', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    releaseYear: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    isReviewed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isUrl: {
          msg: 'Image URL must be a valid URL'
        }
      }
    },
    imageAlt: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    genre: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users', 
        key: 'id',
      }
    }
  }, {
    tableName: 'movies',
    timestamps: true,
  });

  Movie.associate = (models) => {
    Movie.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'creator',
    });

    Movie.hasMany(models.Review, {
        foreignKey: 'movieId',
        as: 'reviews',
    });
  };

  return Movie;
};