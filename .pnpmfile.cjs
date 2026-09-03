module.exports = {
  hooks: {
    readPackage(pkg) {
      if (pkg.dependencies && pkg.dependencies.tar) {
        pkg.dependencies.tar = '7.5.22';
      }
      return pkg;
    }
  }
};
