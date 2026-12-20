import path from "node:path";
import { spawnSync } from "node:child_process";
import CopyPlugin from "copy-webpack-plugin";
import TerserPlugin from "terser-webpack-plugin";
import HtmlMinimizerPlugin from "html-minimizer-webpack-plugin";
import CssMinimizerPlugin from "css-minimizer-webpack-plugin";
import { WebpackManifestPlugin } from "webpack-manifest-plugin";
import { CleanWebpackPlugin } from "clean-webpack-plugin";
import webpack from "webpack";

const __dirname = import.meta.dirname;

export default {
  entry: {
    player: "./src/player.ts",
    player15: "./src/player15.ts",
    viewer: "./src/viewer.tsx",
    viewer17: "./src/viewer17.tsx",
    "eggs/index": "./src/eggs/index.tsx",
    "eggs/IceCreamSandwich/PlatLogoActivity": "./src/eggs/IceCreamSandwich/PlatLogoActivity.ts",
    "eggs/IceCreamSandwich/Nyandroid": "./src/eggs/IceCreamSandwich/Nyandroid.ts",
    "eggs/JellyBean/BeanBag": "./src/eggs/JellyBean/BeanBag.ts",
    "eggs/KitKat/main": "./src/eggs/KitKat/main.ts",
    "eggs/UpsideDownCake/PlatLogoActivity": "./src/eggs/UpsideDownCake/PlatLogoActivity.ts",
    "eggs/VanillaIceCream/PlatLogoActivity": "./src/eggs/VanillaIceCream/PlatLogoActivity.ts",
    "eggs/Baklava/PlatLogoActivity": "./src/eggs/Baklava/PlatLogoActivity.ts",
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
    ],
  },
  plugins: [
    new CleanWebpackPlugin(),
    new WebpackManifestPlugin({
      basePath: "dist",
      publicPath: "",
      assetHookStage: webpack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
      generate: (seed, files, entries) => entries
    }),
    new CopyPlugin({
      patterns: [
        { from: "static", to: "" },
        { from: "node_modules/@fontsource/roboto-mono/files/roboto-mono-latin-400-normal.(woff|woff2)", to: "fonts/[name][ext]" },
      ]
    }),
    {
      apply: compiler => {
        const name = "PreRenderingPlugin";
        compiler.hooks.thisCompilation.tap(name, compilation => {
          compilation.hooks.processAssets.tapAsync({
            name: name, stage: webpack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL
          }, async (assets, callback) => {
            const manifest = assets["manifest.json"].source();
            console.log("Prerendering...");
            const proc = spawnSync("npx", ["tsx", "./src/prerender.tsx", manifest], { encoding: "utf-8" });
            console.error(proc.stderr);
            const result = JSON.parse(proc.stdout);
            for (const res of result) {
              compilation.emitAsset(res[0], new webpack.sources.RawSource(res[1]));
            }
            console.log("Prerendering Completed");
            callback();
          });
        });
      }
    }
  ],
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
  },
  output: {
    filename: "[name].js",
    path: path.resolve(__dirname, "dist"),
  },
  optimization: {
    splitChunks: {
      chunks(chunk) {
        if (chunk.name) {
          if (chunk.name.startsWith("eggs/")) {
            return chunk.name == "eggs/index";
          }
        }
        return true;
      },
      minSize: 16384,
      minChunks: 2,
      filename: "A[name].[contenthash].js",
      cacheGroups: {
        mui: {
          test: /[\\/]node_modules[\\/](@emotion|@fontsource|@mui)[\\/]/,
          priority: 20,
          reuseExistingChunk: true,
          filename: "U[name].[contenthash].js" // Ui
        },
        moment: {
          test: /[\\/]node_modules[\\/](@date-io|dayjs)[\\/]/,
          priority: 10,
          reuseExistingChunk: true,
          filename: "D[name].[contenthash].js" // Date
        },
        default: {
          priority: -20,
          reuseExistingChunk: true,
          filename: "A[name].[contenthash].js" // App
        },
      }
    },
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          compress: {
            passes: 5
          }
        },
        exclude: "playerLoad.js"
      }),
      new TerserPlugin({
        terserOptions: {
          compress: true,
          mangle: false,
          ie8: true,
          ecma: 5,
        },
        include: "playerLoad.js"
      }),
      new HtmlMinimizerPlugin({
        minimizerOptions: {
          conservativeCollapse: false
        }
      }),
      new CssMinimizerPlugin()
    ]
  }
};
