const webpack = require("webpack");
const path = require("path");
const fs = require("fs");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const ts = {
  test: /\.tsx?$/,
  exclude: /node_modules/,
  use: { loader: "ts-loader", options: { transpileOnly: true } },
};
const root = path.resolve(__dirname, "dist/private");
const extensions = [".tsx", ".ts", ".js", ".json"];
module.exports = [
  {
    name: "server",
    target: "node",
    entry: "./src/server/private/server.ts",
    output: { path: root, filename: "server.cjs" },
    module: { rules: [ts] },
    resolve: { extensions, alias: { "@sentry/node": "@sentry/minimal" } },
    plugins: [
      new webpack.IgnorePlugin({
        resourceRegExp: /^(bufferutil|utf-8-validate)$/,
      }),
    ],
    optimization: { minimize: false },
    devtool: false,
    performance: false,
  },
  {
    name: "client",
    target: "web",
    entry: "./src/client/client.tsx",
    output: {
      path: path.join(root, "web"),
      filename: "game.[contenthash].js",
      publicPath: "/static/",
      clean: true,
    },
    resolve: {
      extensions,
      alias: { process: "process/browser" },
      fallback: { crypto: false, stream: require.resolve("stream-browserify") },
    },
    module: {
      rules: [
        ts,
        {
          test: /\.s?css$/,
          use: [
            "style-loader",
            "css-loader",
            {
              loader: "sass-loader",
              options: { sassOptions: { quietDeps: true } },
            },
          ],
        },
        {
          test: /\.(gif|png|jpe?g|svg|ogg|mp3|wav|ico)$/i,
          type: "asset/resource",
        },
      ],
    },
    plugins: [
      new webpack.NormalModuleReplacementPlugin(/\.(png|jpg)$/, (resource) => {
        if (!resource.request.includes("public/images/")) return;
        const file = resource.request.split("public/images/")[1];
        const localized = path.resolve(__dirname, "dist/zh", file + ".svg");
        if (fs.existsSync(localized)) resource.request = localized;
      }),
      new HtmlWebpackPlugin({
        template: "private/game.html",
        filename: "game.html",
        minify: false,
      }),
      new HtmlWebpackPlugin({
        template: "private/lobby.html",
        filename: "lobby.html",
        inject: false,
        minify: false,
      }),
      new webpack.DefinePlugin({
        "process.env.PRIVATE_SERVER": "true",
        "process.env.BUILD_HASH": JSON.stringify("private"),
      }),
      new webpack.ProvidePlugin({ process: "process/browser" }),
    ],
    devtool: false,
    performance: false,
  },
];
