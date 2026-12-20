import * as React from 'react';
import { sprintf } from 'sprintf-js';
import { OpenInNew } from "@mui/icons-material";
import { AppBar, Avatar, Badge, BadgeProps, Box, Button, Card, CardHeader, Checkbox, CircularProgress, Container, createTheme, CssBaseline, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControl, FormControlLabel, Link, MenuItem, Radio, RadioGroup, Select, SelectChangeEvent, Slide, styled, TextField, ThemeProvider, Toolbar, Typography, useMediaQuery, useScrollTrigger } from '@mui/material';
import { CalendarPicker, LocalizationProvider, PickersDay, PickersDayProps } from '@mui/x-date-pickers';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import moment, { Moment } from 'moment';
import { BI, IBI } from './BI';
import { VisibleUniverse15 } from './VisibleUniverse15';
import { Namer15 } from './Namer15';
import { Planet, Star, StarClass, StarClassNames } from './Universe';
import { setLogEnabled } from './Debug';
import { Namer17 } from './Namer17';

type StarColor = "Star_O" | "Star_B" | "Star_A" | "Star_F" | "Star_G" | "Star_K" | "Star_M";

declare module "@mui/material/styles" {
    interface Palette {
        Star_O: Palette["primary"];
        Star_B: Palette["primary"];
        Star_A: Palette["primary"];
        Star_F: Palette["primary"];
        Star_G: Palette["primary"];
        Star_K: Palette["primary"];
        Star_M: Palette["primary"];
    }

    interface PaletteOptions {
        Star_O?: PaletteOptions["primary"];
        Star_B?: PaletteOptions["primary"];
        Star_A?: PaletteOptions["primary"];
        Star_F?: PaletteOptions["primary"];
        Star_G?: PaletteOptions["primary"];
        Star_K?: PaletteOptions["primary"];
        Star_M?: PaletteOptions["primary"];
    }
}

declare module "@mui/material/Badge" {
    interface BadgePropsColorOverrides {
        Star_O: true;
        Star_B: true;
        Star_A: true;
        Star_F: true;
        Star_G: true;
        Star_K: true;
        Star_M: true;
    }
}

const BI_10000 = BI(10000);

if (typeof navigator !== "undefined" && navigator.language !== "en" && navigator.language !== "en-US") {
    let dateLocalized = false;
    const localizeDate = (lang: string) => {
        if (!dateLocalized) {
            dateLocalized = moment.locale(lang) !== "en";
        }
    }
    localizeDate(navigator.language);
    navigator.languages.forEach(localizeDate);
}

const isInt = (str: string) => {
    for (const chr of str) {
        if (chr < "0" || chr > "9") return false;
    }
    return true;
}

const todayDate = moment();

const computeDateByHashOrNull: ((input?: string) => (Moment | null)) = (input?: string) => {
    let initialDate: Moment | null = null;
    if (typeof input === "undefined" && typeof location !== "undefined") {
        input = location.hash;
    }
    if (typeof input !== "undefined") {
        if (input.length === 9) {
            const yearStr = input.substring(1, 5);
            const monthStr = input.substring(5, 7);
            const dayStr = input.substring(7, 9);
            if (isInt(yearStr) && isInt(monthStr) && isInt(dayStr)) {
                const year = parseInt(yearStr, 10);
                const month = parseInt(monthStr, 10);
                const day = parseInt(dayStr, 10);
                if (year >= 2020 && year <= 2099 && month >= 0 && month < 12 && day >= 1 && day <= 31) {
                    const newDate = moment({ year: year, month: month, date: day });
                    if (newDate.isValid()) {
                        initialDate = newDate;
                    }
                }
            }
        }
    }
    return initialDate;
}

const computeInitialDate: (() => Moment) = () => {
    const initialDate: Moment | null = computeDateByHashOrNull();
    return initialDate == null ? todayDate : initialDate;
}

const replaceVersionInUrl = (is17: boolean) => {
    if (typeof location === "undefined" || typeof history === "undefined") return;
    const url = new URL(location.href);
    const pathParts = url.pathname.split("/");
    let lastPart = pathParts[pathParts.length - 1];
    if (lastPart == "viewer.html" && is17) {
        lastPart = "viewer17.html";
    } else if (lastPart == "viewer" && is17) {
        lastPart = "viewer17";
    } else if (lastPart == "viewer17.html" && !is17) {
        lastPart = "viewer.html";
    } else if (lastPart == "viewer17" && !is17) {
        lastPart = "viewer";
    }
    if (lastPart != pathParts[pathParts.length - 1]) {
        pathParts[pathParts.length - 1] = lastPart;
        url.pathname = pathParts.join("/");
        try {
            history.replaceState({}, "", url.href);
        } catch (e) {
            console.warn("Failed to replaceState:", e, "target url:", url.href);
        }
    }
};

const initialDate = computeInitialDate();
const minDate = moment("2020-01-01");
const universeMap = new Map<number, VisibleUniverse15>();
let lastYear = 0, lastMonth = 0;

setLogEnabled(false); // required for prerendering

const colorTransitionStr = "background-color 250ms cubic-bezier(0.4,0,0.2,1), color 250ms cubic-bezier(0.4,0,0.2,1)";

let theme = createTheme();

theme = createTheme(theme, {
    palette: {
        Star_O: theme.palette.augmentColor({ color: { main: "#6666FF" } }),
        Star_B: theme.palette.augmentColor({ color: { main: "#CCCCFF" } }),
        Star_A: theme.palette.augmentColor({ color: { main: "#EEEEFF" } }),
        Star_F: theme.palette.augmentColor({ color: { main: "#FFFFFF" } }),
        Star_G: theme.palette.augmentColor({ color: { main: "#FFFF66" } }),
        Star_K: theme.palette.augmentColor({ color: { main: "#FFCC33" } }),
        Star_M: theme.palette.augmentColor({ color: { main: "#FF8800" } }),
    }
});

const themeB = createTheme(theme, { palette: { primary: theme.palette.Star_B } });
const themeK = createTheme(theme, { palette: { primary: theme.palette.Star_K } });
const themes = [
    createTheme(theme, { palette: { primary: theme.palette.Star_O } }),
    themeB,
    themeB,
    themeB,
    themeK,
    themeK,
    createTheme(theme, { palette: { primary: theme.palette.Star_M } }),
];

let themeDark = createTheme({ palette: { mode: "dark" } });

themeDark = createTheme(themeDark, {
    palette: {
        Star_O: themeDark.palette.augmentColor({ color: { main: "#6666FF" } }),
        Star_B: themeDark.palette.augmentColor({ color: { main: "#CCCCFF" } }),
        Star_A: themeDark.palette.augmentColor({ color: { main: "#EEEEFF" } }),
        Star_F: themeDark.palette.augmentColor({ color: { main: "#FFFFFF" } }),
        Star_G: themeDark.palette.augmentColor({ color: { main: "#FFFF66" } }),
        Star_K: themeDark.palette.augmentColor({ color: { main: "#FFCC33" } }),
        Star_M: themeDark.palette.augmentColor({ color: { main: "#FF8800" } }),
    }
});

const themeBDark = createTheme(themeDark, { palette: { primary: themeDark.palette.Star_B } });
const themeKDark = createTheme(themeDark, { palette: { primary: themeDark.palette.Star_K } });
const themesDark = [
    createTheme(themeDark, { palette: { primary: themeDark.palette.Star_O } }),
    themeBDark,
    themeBDark,
    themeBDark,
    themeKDark,
    themeKDark,
    createTheme(themeDark, { palette: { primary: themeDark.palette.Star_M } }),
];

const momentToSeed = (moment: Moment) => {
    return moment.year() * 10000 + moment.month() * 100 + moment.date();
}

const newUniverse = (seed: IBI, useUniverse17: boolean) => {
    const universe = new VisibleUniverse15(useUniverse17 ? new Namer17() : new Namer15(), seed);
    universe.initRandom();
    return universe;
};

const getUniverse: ((moment: Moment, useUniverse17: boolean) => VisibleUniverse15) = (moment, useUniverse17) => {
    const year = moment.year();
    const month = moment.month();
    if (year !== lastYear && month !== lastMonth) {
        lastYear = year;
        lastMonth = month;
        universeMap.clear();
    }
    const seed = year * 10000 + month * 100 + moment.date();
    let cached = universeMap.get(seed);
    if (cached && useUniverse17 != (cached.namer instanceof Namer17)) {
        cached = undefined;
    }
    if (!cached) {
        cached = newUniverse(BI(seed), useUniverse17);
        universeMap.set(seed, cached);
    }
    return cached;
}

let initialStarClass: StarClass | undefined;

const getInitialStarClass = (useUniverse17: boolean) => {
    if (initialStarClass) return initialStarClass;
    return initialStarClass = getUniverse(initialDate, useUniverse17).star.cls;
};

const borderedStyle = {
    border: "1px solid rgba(0, 0, 0, 0.87)"
};
const BorderedBadge = styled(Badge)<BadgeProps>({
    "& .MuiBadge-badge": borderedStyle
});

const HideOnScroll = ({ children }) => {
    const trigger = useScrollTrigger();

    return (
        <Slide appear={false} direction="down" in={!trigger}>
            {children}
        </Slide>
    );
}

const PlanetCard = ({ planet, index, count, color, truncate, is17 }:
    { planet: Planet, index: number, count: number, color: StarColor, truncate: boolean, is17: boolean }) => {
    const isStar = planet instanceof Star;
    const truncate3 = truncate ? ((n: number) => n.toFixed(3)) : ((n: number) => n);
    return (
        <Card raised sx={{ margin: "16px 0", borderRadius: "16px" }}>
            <CardHeader
                avatar={
                    <Avatar
                        sx={{ bgcolor: is17 ? undefined : (color + ".main"), color: is17 ? undefined : (color + ".contrastText"), transition: colorTransitionStr }}
                        style={is17 ? { border: "2px solid " + planet.color } : color === "Star_F" ? borderedStyle : undefined}>
                        {String(index + 1)}
                    </Avatar>
                }
                title={planet.name}
                subheader={isStar ? "Star" : "Planet"}
            />
            <Divider />
            {isStar ? (
                <React.Fragment>
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Class</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {StarClassNames[planet.cls]}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Radius</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {truncate3(planet.radius)}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Mass</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {truncate ? sprintf("%.3e", planet.mass) : sprintf("%e", planet.mass)}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Bodies</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {count}
                        </Typography>
                    </Box>
                </React.Fragment>
            ) : (
                <React.Fragment>
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Radius</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {truncate3(planet.radius)}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Orbit radius</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {truncate3(planet.pos.distance(planet.orbitCenter))}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Speed</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {truncate3(planet.speed)}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Type</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {planet.description}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Atmosphere</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {planet.atmosphere}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Fauna</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {planet.fauna}
                        </Typography>
                    </Box>
                    <Divider />
                    <Box sx={{ p: 2 }}>
                        <Typography variant="body2">Flora</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {planet.flora}
                        </Typography>
                    </Box>
                </React.Fragment>
            )}
        </Card>
    )
}

const CalendarPart = ({ topRef, showCount, setShowCount, date, setDate, truncate, setTruncate, is17 }:
    { topRef: React.RefObject<HTMLElement>, showCount: boolean, setShowCount: (_: boolean) => void, date: Moment, setDate: (_: Moment) => void, truncate: boolean, setTruncate: (_: boolean) => void, is17: boolean }
) => {
    const renderDay = (day: Moment, _, props: PickersDayProps<Moment>) => {
        if (!showCount || props.outsideCurrentMonth) {
            return <PickersDay {...props} />;
        }
        const universe = getUniverse(day, is17);
        const cls = universe.star.cls;
        const color = ("Star_" + StarClassNames[cls]) as StarColor;
        const click = () => setDate(day);
        if (cls === StarClass.F) {
            return (
                <BorderedBadge
                    badgeContent={universe.planets.length}
                    onClick={click}
                    color={color}
                    overlap="circular">
                    <PickersDay {...props} />
                </BorderedBadge>
            );
        }
        return (
            <Badge
                badgeContent={universe.planets.length}
                onClick={click}
                color={color}
                overlap="circular">
                <PickersDay {...props} />
            </Badge>
        );
    }
    return (
        <Box id="top" textAlign="center" sx={{ userSelect: "none", WebkitUserSelect: "none", MozUserSelect: "none", msUserSelect: "none" }} ref={topRef}>
            <FormControlLabel
                control={<Checkbox checked={!truncate} onChange={e => setTruncate(!e.target.checked)} />}
                label="Show all decimal places"
                sx={{ textAlign: "left" }} />
            <br />
            <FormControlLabel
                control={<Checkbox checked={showCount} onChange={e => setShowCount(e.target.checked)} />}
                label="Show number of planets on calendar"
                sx={{ textAlign: "left" }} />
            <br />
            <Card elevation={4} sx={{ borderRadius: "32px", display: "inline-block" }}>
                <LocalizationProvider dateAdapter={AdapterMoment}>
                    <CalendarPicker
                        dayOfWeekFormatter={x => x}
                        minDate={minDate}
                        date={date}
                        onChange={(date) => { setDate(date!) }}
                        reduceAnimations={false}
                        renderDay={renderDay} />
                </LocalizationProvider>
            </Card>
        </Box>
    );
};

const DialogPart = ({ seed, show, setShow, is17 }: { seed: number, show: boolean, setShow: (_: boolean) => void, is17: boolean }) => {
    const [version, setVersion] = React.useState("v15");
    const link = "player" + (version !== "v14" ? "15" : "") + ".html#seed=" + seed + (version === "v16" ? "&is16=1" : "") + (is17 ? "&use17=1" : "");
    const closeDialog = () => setShow(false);
    return (
        <Dialog
            open={show}
            onClose={closeDialog}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description">
            <DialogTitle id="alert-dialog-title">Select Version</DialogTitle>
            <DialogContent>
                <FormControl id="alert-dialog-description">
                    <RadioGroup
                        value={version}
                        onChange={e => setVersion(e.target.value)}
                        name="radio-buttons-group">
                        <FormControlLabel value="v14" control={<Radio />} label="Android 14 (Upside Down Cake)" />
                        <FormControlLabel value="v15" control={<Radio />} label="Android 15 (Vanilla Ice Cream)" />
                        <FormControlLabel value="v16" control={<Radio />} label="Android 16 (Baklava)" />
                    </RadioGroup>
                </FormControl>
            </DialogContent>
            <DialogActions>
                <Button onClick={closeDialog}>Cancel</Button>
                <Button href={link} onClick={closeDialog} autoFocus>Play</Button>
            </DialogActions>
        </Dialog>)
}

const FindPart = ({ topRef, findRef, is17, changeVersion }: {
    topRef: React.RefObject<HTMLElement>,
    findRef: React.RefObject<HTMLElement>,
    is17: boolean,
    changeVersion: (event: React.ChangeEvent<HTMLInputElement>) => void,
}) => {
    const MIN_NUMBER = 1;
    const MAX_NUMBER = 91131;
    const numberRef = React.useRef<HTMLInputElement>(null);
    const starSelectRef = React.useRef<HTMLElement>(null);
    const [selectedPrefix, setSelectedPrefix] = React.useState<string>("choose");
    const [isNumberError, setNumberError] = React.useState<boolean>(false);
    const [universeList, setUniverseList] = React.useState<VisibleUniverse15[] | null>(null);
    const [selectedSeed, setSelectedSeed] = React.useState<string>("0");
    const validateFindNumber = React.useCallback(() => {
        const input = numberRef.current;
        if (input == null) return false;
        const value = input.valueAsNumber;
        if (value < MIN_NUMBER || value > MAX_NUMBER) return false;
        return true;
    }, []);
    const onInputChange = React.useCallback(() => {
        if (universeList != null) setUniverseList(null);
    }, [universeList]);
    const onPrefixSelect = React.useCallback((e: SelectChangeEvent<string>) => {
        setSelectedPrefix(e.target.value);
        onInputChange();
    }, [onInputChange]);
    const revalidateFindNumber = React.useCallback(() => {
        setNumberError(!validateFindNumber());
        onInputChange();
    }, [onInputChange]);
    const onFindClick = React.useCallback(() => {
        const input = numberRef.current;
        if (input == null) return;
        if (!validateFindNumber()) return;
        const value = input.valueAsNumber;
        const universes: VisibleUniverse15[] = [];
        for (let base = 202; base <= 209; base++) {
            const seed = (base * 100000 + value);
            if (computeDateByHashOrNull("#" + seed) != null) {
                const universe = newUniverse(BI(seed), is17);
                universes.push(universe);
            }
        }
        setUniverseList(universes);
        setSelectedSeed("0");
    }, [is17]);
    const onUniverseSelect = React.useCallback((e: SelectChangeEvent<string>) => {
        setSelectedSeed(e.target.value);
    }, []);
    const onKeyDown = React.useCallback((e: React.KeyboardEvent) => {
        if ((e.key == "Enter" || e.keyCode == 13)) {
            onFindClick();
        }
    }, [onFindClick]);
    const viewUniverse = React.useCallback(() => {
        location.hash = "#" + selectedSeed;
        setTimeout(() => {
            if (topRef.current) topRef.current.scrollIntoView({ behavior: "smooth" });
        }, 100);
    }, [selectedSeed]);
    const onVersionChange = React.useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        changeVersion(event);
        setTimeout(() => {
            if (findRef.current) findRef.current.scrollIntoView({ behavior: "smooth" });
        }, 100);
    }, [changeVersion]);
    React.useEffect(() => {
        if (universeList != null && universeList.length) {
            if (starSelectRef.current != null) starSelectRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [universeList]);
    React.useEffect(() => {
        setUniverseList(null);
        setSelectedPrefix("choose");
    }, [is17]);
    return (
        <Box id="find-part" textAlign="center" ref={findRef}>
            <Typography variant="h5" component="p" sx={{ margin: "0.4em 0" }}>↓ ENTER INFO BELOW TO FIND A DAY ↓</Typography>
            <RadioGroup
                sx={{ display: "inline-block", textAlign: "center" }}
                value={is17 ? "17" : "pre17"}
                onChange={onVersionChange}>
                <FormControlLabel
                    value="pre17"
                    control={<Radio />}
                    label="14/15/16"
                    sx={{ textAlign: "left" }} />
                <FormControlLabel
                    value="17"
                    control={<Radio />}
                    label="17Preview"
                    sx={{ textAlign: "left" }} />
                <br />
            </RadioGroup>
            <p>
                Fill in the information based on the first line on the screen, e.g.<br />
                STAR: {is17 ? "Quincetart-(Draft) C 3726" : "Lollipop Penultima"} (<b>{is17 ? "17" : "VIC"}-60001</b>)
            </p>
            <Card sx={{ borderRadius: "16px", display: "inline-block" }}>
                <Box sx={{ display: "inline-flex", flexDirection: "row", padding: "0 8px", alignItems: "center" }}>
                    <TextField
                        select
                        label="Prefix"
                        sx={{ margin: "8px 0" }}
                        value={selectedPrefix}
                        SelectProps={{
                            onChange: onPrefixSelect,
                        }}>
                        <MenuItem value="choose">Select Prefix</MenuItem>
                        <MenuItem value="udc" disabled={is17}>UDC-{!is17 ? "" : " (switch version first)"}</MenuItem>
                        <MenuItem value="vic" disabled={is17}>VIC-{!is17 ? "" : " (switch version first)"}</MenuItem>
                        <MenuItem value="16" disabled={is17}>16-{!is17 ? "" : " (switch version first)"}</MenuItem>
                        <MenuItem value="17" disabled={!is17}>17-{is17 ? "" : " (switch version first)"}</MenuItem>
                        <MenuItem value="other">Other (might not match)</MenuItem>
                    </TextField>
                    <TextField
                        label="Number"
                        type="number"
                        error={isNumberError}
                        sx={{ margin: "8px 0" }}
                        inputProps={{ min: MIN_NUMBER, max: MAX_NUMBER }}
                        inputRef={numberRef}
                        onInput={revalidateFindNumber}
                        onKeyDown={onKeyDown}
                        defaultValue="60001" />
                    <Button
                        sx={{ margin: "0 8px" }}
                        variant="contained"
                        disabled={isNumberError || selectedPrefix == "choose"}
                        onClick={onFindClick}>Find</Button>
                </Box>
                {(universeList != null) && (universeList.length > 0 ? (<>
                    <br />
                    <Box sx={{ display: "inline-flex", flexDirection: "row", padding: "0 8px", alignItems: "center" }}>
                        <Select
                            ref={starSelectRef}
                            sx={{ margin: "8px 0" }}
                            value={selectedSeed}
                            onChange={onUniverseSelect}>
                            <MenuItem value="0">Select Star</MenuItem>
                            {universeList.map(u => (
                                <MenuItem
                                    key={String(u.randomSeed)}
                                    value={String(u.randomSeed)}>
                                    {u.star.name} ({String(u.randomSeed.divide(BI_10000))})
                                </MenuItem>
                            ))}
                        </Select>
                        <Button
                            sx={{ margin: "0 8px" }}
                            variant="contained"
                            disabled={selectedSeed == "0"}
                            onClick={viewUniverse}>View</Button>
                    </Box>
                </>) : (
                    <p>Error: Cannot find a valid date</p>
                ))}
            </Card>
        </Box >
    );
}

const AppContent = ({ setTheme, is17, set17 }: { setTheme: (_: number) => void, is17: boolean, set17: (_: boolean) => void }) => {
    const [date, setDate] = React.useState(initialDate);
    const [showCount, setShowCount] = React.useState(false);
    const [showDialog, setShowDialog] = React.useState(false);
    const [truncateResult, setTruncateResult] = React.useState(true);
    const topRef = React.useRef<HTMLElement>(null);
    const findPartRef = React.useRef<HTMLElement>(null);
    const seed = momentToSeed(date);
    const universe = getUniverse(date, is17);
    const count = universe.planets.length;
    const starColor = ("Star_" + StarClassNames[universe.star.cls]) as StarColor;
    const setDateWithThemeAndTitle = React.useCallback((date: Moment) => {
        setDate(date);
        setTheme(getUniverse(date, is17).star.cls);
        if (date === todayDate) {
            document.title = (is17 ? "17Preview" : "LAndroid 14/15/16") + " Easter Egg Planet Viewer";
        } else {
            document.title = `Day ${date.format("L")} - ${is17 ? "17Preview" : "LAndroid 14/15/16"} Easter Egg Planet Viewer`;
        }
    }, [is17]);
    React.useEffect(() => setDateWithThemeAndTitle(date), [setDateWithThemeAndTitle]);
    React.useEffect(() => {
        const listener = () => {
            const newDate: Moment | null = computeDateByHashOrNull();
            if (!date.isSame(newDate))
                setDateWithThemeAndTitle(newDate == null ? initialDate : newDate);
        };
        window.addEventListener("hashchange", listener);
        return () => {
            window.removeEventListener("hashchange", listener);
        }
    }, [date, setDateWithThemeAndTitle]);
    const setDateDispatch = React.useCallback((date: Moment) => {
        setDateWithThemeAndTitle(date);
        location.hash = "#" + momentToSeed(date);
    }, [setDateWithThemeAndTitle]);
    const onVersionChange = React.useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = (event.target as HTMLInputElement).value == "17";
        set17(newValue);
        replaceVersionInUrl(newValue);
    }, [set17]);
    return (
        <>
            <center>
                <RadioGroup
                    sx={{ display: "inline-block", textAlign: "center" }}
                    value={is17 ? "17" : "pre17"}
                    onChange={onVersionChange}>
                    <FormControlLabel
                        value="pre17"
                        control={<Radio />}
                        label="14/15/16"
                        sx={{ textAlign: "left" }} />
                    <FormControlLabel
                        value="17"
                        control={<Radio />}
                        label="17Preview"
                        sx={{ textAlign: "left" }} />
                    <br />
                </RadioGroup>
            </center>
            <CalendarPart
                topRef={topRef}
                showCount={showCount}
                setShowCount={setShowCount}
                date={date}
                setDate={setDateDispatch}
                truncate={truncateResult}
                setTruncate={setTruncateResult}
                is17={is17} />
            <center>
                <Link
                    href="#find-part"
                    onClick={e => {
                        if (findPartRef.current) {
                            e.preventDefault();
                            findPartRef.current.scrollIntoView({ behavior: "smooth" });
                        }
                    }}>
                    Not sure which day? Click here to find out!
                </Link>
            </center>
            <Box>
                <p>
                    <b>Easter egg content on {date.format("L")}:</b>
                    <Button sx={{ margin: "0 8px" }} variant="contained" onClick={() => setShowDialog(true)}>Play Online</Button>
                    <br />Initial Position: <b>{universe.ship.pos.str()}</b>
                    <br />Number of planets: <b>{count}</b>
                </p>
            </Box>
            <Box>
                <PlanetCard key={-1} planet={universe.star} index={-1} count={count} color={starColor} truncate={truncateResult} is17={is17} />
                {universe.planets.map((planet, index) => (<PlanetCard key={index} planet={planet} index={index} count={count} color={starColor} truncate={truncateResult} is17={is17} />))}
            </Box>
            <Divider />
            <FindPart
                topRef={topRef}
                findRef={findPartRef}
                is17={is17}
                changeVersion={onVersionChange} />
            <Link href="#top" onClick={e => { if (topRef.current) { e.preventDefault(); topRef.current.scrollIntoView({ behavior: "smooth" }) } }}>Back to Top</Link>
            {" | "}
            <DialogPart
                seed={seed}
                show={showDialog}
                setShow={setShowDialog}
                is17={is17} />
        </>
    );
}

export default ({ P, in17 }: { P?: boolean, in17?: boolean }) => {
    const darkMode = P || useMediaQuery("(prefers-color-scheme: dark)");
    const [use17, setUse17] = React.useState<boolean>(!!in17);
    const [themeIndex, setThemeIndex] = React.useState<number>(getInitialStarClass(!!in17));
    return (
        <ThemeProvider theme={P ? themeDark : (darkMode ? themesDark : themes)[themeIndex]}>
            <CssBaseline />
            <HideOnScroll>
                <AppBar>
                    <Toolbar sx={{ bgcolor: darkMode ? undefined : "primary.main", transition: colorTransitionStr }}>
                        <Typography variant="h6" component="h1">
                            {use17 ? "17Preview" : "LAndroid"} Easter Egg Planet Viewer
                        </Typography>
                    </Toolbar>
                </AppBar>
            </HideOnScroll>
            <Toolbar />
            <Container>
                <Box sx={{ my: 2 }}>
                    <p>
                        View the daily planets of {use17 ? "17Preview Easter Egg" : "LAndroid Easter Egg (Android 14/15/16 Easter Egg)"}, including the names, types, and total numbers of stars and planets.
                        You can also view the content for past or future days{use17 ? "" : ", and play LAndroid Easter Egg for specific days"}.
                    </p>
                    <p>We use the generation algorithm from the original {use17 ? "17Preview" : "14/15/16"} Easter Egg, but the content cannot be guaranteed to match the original. This project is not affiliated with Android or Google.</p>
                    <center>
                        <Typography variant="h5" component="p" gutterBottom>↓ SELECT A DATE BELOW TO VIEW THE CONTENT ↓</Typography>
                    </center>
                    {P ? <center><CircularProgress /></center> : <AppContent setTheme={setThemeIndex} is17={use17} set17={setUse17} />}
                    <noscript><center>You need to enable JavaScript to run this app.</center></noscript>
                    <Link href="/">Home</Link>
                    {" | "}
                    <Link target="_blank" href="https://github.com/lll69/landroid-web">GitHub<OpenInNew fontSize="inherit" /></Link>
                    {" | "}
                    <Link target="_blank" href="https://lll69.github.io/blog/changelogs/landroid-web.html">Changelog<OpenInNew fontSize="inherit" /></Link>
                </Box>
            </Container>
        </ThemeProvider>
    );
}
