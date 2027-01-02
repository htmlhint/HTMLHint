"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = {
    id: 'doctype-html5',
    description: 'Invalid doctype. Use: "<!DOCTYPE html>"',
    init(parser, reporter) {
        const reWhitespace = /[\t\n\f\r ]+/g;
        const reDoctype = /^doctype html( system (["'])about:legacy-compat\2)? ?$/i;
        const onComment = (event) => {
            if (event.long === false &&
                !reDoctype.test(event.content.replace(reWhitespace, ' '))) {
                reporter.warn('Invalid doctype. Use: "<!DOCTYPE html>"', event.line, event.col, this, event.raw);
            }
        };
        const onTagStart = () => {
            parser.removeListener('comment', onComment);
            parser.removeListener('tagstart', onTagStart);
        };
        parser.addListener('comment', onComment);
        parser.addListener('tagstart', onTagStart);
    },
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZG9jdHlwZS1odG1sNS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL3J1bGVzL2RvY3R5cGUtaHRtbDUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFHQSxrQkFBZTtJQUNiLEVBQUUsRUFBRSxlQUFlO0lBQ25CLFdBQVcsRUFBRSx5Q0FBeUM7SUFDdEQsSUFBSSxDQUFDLE1BQU0sRUFBRSxRQUFRO1FBSW5CLE1BQU0sWUFBWSxHQUFHLGVBQWUsQ0FBQTtRQUNwQyxNQUFNLFNBQVMsR0FBRyx5REFBeUQsQ0FBQTtRQUUzRSxNQUFNLFNBQVMsR0FBYSxDQUFDLEtBQUssRUFBRSxFQUFFO1lBQ3BDLElBQ0UsS0FBSyxDQUFDLElBQUksS0FBSyxLQUFLO2dCQUNwQixDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsWUFBWSxFQUFFLEdBQUcsQ0FBQyxDQUFDLEVBQ3pELENBQUM7Z0JBQ0QsUUFBUSxDQUFDLElBQUksQ0FDWCx5Q0FBeUMsRUFDekMsS0FBSyxDQUFDLElBQUksRUFDVixLQUFLLENBQUMsR0FBRyxFQUNULElBQUksRUFDSixLQUFLLENBQUMsR0FBRyxDQUNWLENBQUE7WUFDSCxDQUFDO1FBQ0gsQ0FBQyxDQUFBO1FBRUQsTUFBTSxVQUFVLEdBQWEsR0FBRyxFQUFFO1lBQ2hDLE1BQU0sQ0FBQyxjQUFjLENBQUMsU0FBUyxFQUFFLFNBQVMsQ0FBQyxDQUFBO1lBQzNDLE1BQU0sQ0FBQyxjQUFjLENBQUMsVUFBVSxFQUFFLFVBQVUsQ0FBQyxDQUFBO1FBQy9DLENBQUMsQ0FBQTtRQUVELE1BQU0sQ0FBQyxXQUFXLENBQUMsU0FBUyxFQUFFLFNBQVMsQ0FBQyxDQUFBO1FBQ3hDLE1BQU0sQ0FBQyxXQUFXLENBQUMsVUFBVSxFQUFFLFVBQVUsQ0FBQyxDQUFBO0lBQzVDLENBQUM7Q0FDTSxDQUFBIn0=