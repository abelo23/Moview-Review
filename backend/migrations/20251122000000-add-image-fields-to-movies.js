'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('movies', 'imageUrl', {
      type: Sequelize.STRING,
      allowNull: true
    });
    
    await queryInterface.addColumn('movies', 'imageAlt', {
      type: Sequelize.STRING,
      allowNull: true
    });
    
    await queryInterface.addColumn('movies', 'description', {
      type: Sequelize.TEXT,
      allowNull: true
    });
    
    await queryInterface.addColumn('movies', 'genre', {
      type: Sequelize.STRING,
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('movies', 'imageUrl');
    await queryInterface.removeColumn('movies', 'imageAlt');
    await queryInterface.removeColumn('movies', 'description');
    await queryInterface.removeColumn('movies', 'genre');
  }
};