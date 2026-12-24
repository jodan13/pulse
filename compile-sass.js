const { Transform } = require('stream');
const sass = require('sass');

module.exports = function compileSass(options = {}) {
  return new Transform({
    objectMode: true,
    transform(file, encoding, done) {
      if (file.isNull()) return done(null, file);
      if (!file.isBuffer()) return done(new Error('Sass input must be buffered'));
      if (file.basename.startsWith('_')) return done();
      const cssPath = file.path.replace(/\.s[ac]ss$/, '.css');
      sass.render({
        ...options,
        file: file.path,
        data: file.contents.toString(),
        indentedSyntax: file.extname === '.sass',
        includePaths: [file.dirname],
        outFile: cssPath,
        omitSourceMapUrl: true
      }, (error, result) => {
        if (error) return done(error);
        try {
          file.contents = result.css;
          file.path = cssPath;
          done(null, file);
        } catch (err) {
          done(err);
        }
      });
    }
  });
};
