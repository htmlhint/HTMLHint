"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseGlob = parseGlob;
const fs_1 = require("fs");
const glob_1 = require("glob");
const isGlob = require("is-glob");
function parseGlob(target) {
    const segments = target.split(/[/\\]/);
    const basename = segments.pop();
    const firstGlob = segments.findIndex((segment, index) => {
        var _a;
        if (!(0, glob_1.hasMagic)(segment, { magicalBraces: true }))
            return false;
        const directory = segments.slice(0, index + 1).join('/');
        return !((_a = (0, fs_1.statSync)(directory, { throwIfNoEntry: false })) === null || _a === void 0 ? void 0 : _a.isDirectory());
    });
    const directories = firstGlob === -1 ? segments : segments.slice(0, firstGlob);
    const base = directories.join('/');
    return {
        base: base || (target.startsWith('/') ? '/' : '.'),
        glob: target.slice(base.length).replace(/^[/\\]/, ''),
        is: {
            glob: firstGlob !== -1 || isGlob(target),
        },
        path: { basename },
    };
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicGFyc2UtZ2xvYi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jbGkvcGFyc2UtZ2xvYi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUlBLDhCQThCQztBQWxDRCwyQkFBNkI7QUFDN0IsK0JBQStCO0FBQy9CLGtDQUFrQztBQUVsQyxTQUFnQixTQUFTLENBQUMsTUFBYztJQVV0QyxNQUFNLFFBQVEsR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxDQUFBO0lBQ3RDLE1BQU0sUUFBUSxHQUFHLFFBQVEsQ0FBQyxHQUFHLEVBQUcsQ0FBQTtJQUNoQyxNQUFNLFNBQVMsR0FBRyxRQUFRLENBQUMsU0FBUyxDQUFDLENBQUMsT0FBTyxFQUFFLEtBQUssRUFBRSxFQUFFOztRQUN0RCxJQUFJLENBQUMsSUFBQSxlQUFRLEVBQUMsT0FBTyxFQUFFLEVBQUUsYUFBYSxFQUFFLElBQUksRUFBRSxDQUFDO1lBQUUsT0FBTyxLQUFLLENBQUE7UUFHN0QsTUFBTSxTQUFTLEdBQUcsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDLEVBQUUsS0FBSyxHQUFHLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQTtRQUN4RCxPQUFPLENBQUMsQ0FBQSxNQUFBLElBQUEsYUFBUSxFQUFDLFNBQVMsRUFBRSxFQUFFLGNBQWMsRUFBRSxLQUFLLEVBQUUsQ0FBQywwQ0FBRSxXQUFXLEVBQUUsQ0FBQSxDQUFBO0lBQ3ZFLENBQUMsQ0FBQyxDQUFBO0lBQ0YsTUFBTSxXQUFXLEdBQUcsU0FBUyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLFNBQVMsQ0FBQyxDQUFBO0lBQzlFLE1BQU0sSUFBSSxHQUFHLFdBQVcsQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUE7SUFFbEMsT0FBTztRQUNMLElBQUksRUFBRSxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQztRQUNsRCxJQUFJLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsT0FBTyxDQUFDLFFBQVEsRUFBRSxFQUFFLENBQUM7UUFDckQsRUFBRSxFQUFFO1lBQ0YsSUFBSSxFQUFFLFNBQVMsS0FBSyxDQUFDLENBQUMsSUFBSSxNQUFNLENBQUMsTUFBTSxDQUFDO1NBQ3pDO1FBQ0QsSUFBSSxFQUFFLEVBQUUsUUFBUSxFQUFFO0tBQ25CLENBQUE7QUFDSCxDQUFDIn0=