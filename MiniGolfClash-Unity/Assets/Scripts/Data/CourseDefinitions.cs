using UnityEngine;
using System.Collections.Generic;

namespace MiniGolfClash.Data
{
    /// <summary>
    /// Defines all courses with appropriate PAR limits and difficulty scaling.
    /// Each course has 3 holes with PAR based on difficulty.
    /// </summary>
    public static class CourseDefinitions
    {
        #region PAR Guidelines
        /*
         * PAR LIMITS BY DIFFICULTY:
         *
         * Easy Courses:      Total PAR 7-8  (Avg 2-3 per hole)
         * Medium Courses:    Total PAR 9-11 (Avg 3-4 per hole)
         * Hard Courses:      Total PAR 11-13 (Avg 4-4.5 per hole)
         * Expert Courses:    Total PAR 13-15 (Avg 4.5-5 per hole)
         *
         * Individual Hole PAR:
         * - PAR 2: Short straight shot, minimal obstacles
         * - PAR 3: Medium length or 1-2 obstacles
         * - PAR 4: Long course or multiple obstacles
         * - PAR 5: Complex course with several turns/obstacles
         * - PAR 6: Expert only, extreme challenge
         */
        #endregion

        public static List<CourseTemplate> GetAllCourses()
        {
            return new List<CourseTemplate>
            {
                CreateSunnyMeadow(),
                CreateWindmillValley(),
                CreateDinoPark(),
                CreateFantasyCastle(),
                CreateCircusFun(),
                CreatePirateBay(),
                CreateSpaceOdyssey(),
                CreateInfernoIsland()
            };
        }

        #region Easy Courses (Unlock Level 1-5)

        private static CourseTemplate CreateSunnyMeadow()
        {
            return new CourseTemplate
            {
                CourseId = "sunny_meadow",
                CourseName = "Sunny Meadow",
                Description = "A peaceful meadow to learn the basics",
                Difficulty = CourseDifficulty.Easy,
                UnlockLevel = 1,
                EntryFee = 100,
                MaxReward = 300,
                Theme = CourseTheme.Nature,
                TotalPar = 7, // Easy: 2+2+3
                Holes = new List<HoleTemplate>
                {
                    new HoleTemplate
                    {
                        HoleName = "The Gentle Start",
                        Par = 2,
                        Length = 5f, // meters
                        Obstacles = new List<string> { },
                        Surfaces = new List<string> { "grass" },
                        Description = "Straight shot to the hole"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Around the Flowers",
                        Par = 2,
                        Length = 6f,
                        Obstacles = new List<string> { "flower_bed_left", "flower_bed_right" },
                        Surfaces = new List<string> { "grass" },
                        Description = "Gentle curve with decorative flowers"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Twin Hills",
                        Par = 3,
                        Length = 8f,
                        Obstacles = new List<string> { "small_hill_1", "small_hill_2" },
                        Surfaces = new List<string> { "grass" },
                        Description = "Navigate between two gentle hills"
                    }
                }
            };
        }

        private static CourseTemplate CreateWindmillValley()
        {
            return new CourseTemplate
            {
                CourseId = "windmill_valley",
                CourseName = "Windmill Valley",
                Description = "Classic Dutch windmills challenge your timing",
                Difficulty = CourseDifficulty.Easy,
                UnlockLevel = 3,
                EntryFee = 200,
                MaxReward = 600,
                Theme = CourseTheme.Village,
                TotalPar = 8, // Easy: 2+3+3
                Holes = new List<HoleTemplate>
                {
                    new HoleTemplate
                    {
                        HoleName = "The Mill",
                        Par = 2,
                        Length = 6f,
                        Obstacles = new List<string> { "windmill_slow" },
                        Surfaces = new List<string> { "grass" },
                        Description = "Time your shot through the windmill"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Double Trouble",
                        Par = 3,
                        Length = 9f,
                        Obstacles = new List<string> { "windmill_1", "windmill_2" },
                        Surfaces = new List<string> { "grass", "cobblestone" },
                        Description = "Two windmills spinning opposite directions"
                    },
                    new HoleTemplate
                    {
                        HoleName = "The Gauntlet",
                        Par = 3,
                        Length = 10f,
                        Obstacles = new List<string> { "windmill_1", "windmill_2", "windmill_3" },
                        Surfaces = new List<string> { "grass", "cobblestone" },
                        Description = "Three windmills in a row!"
                    }
                }
            };
        }

        #endregion

        #region Medium Courses (Unlock Level 5-15)

        private static CourseTemplate CreateDinoPark()
        {
            return new CourseTemplate
            {
                CourseId = "dino_park",
                CourseName = "Dino Park",
                Description = "Putt through prehistoric giants!",
                Difficulty = CourseDifficulty.Medium,
                UnlockLevel = 5,
                EntryFee = 400,
                MaxReward = 1200,
                Theme = CourseTheme.Prehistoric,
                TotalPar = 10, // Medium: 3+3+4
                Holes = new List<HoleTemplate>
                {
                    new HoleTemplate
                    {
                        HoleName = "T-Rex Trail",
                        Par = 3,
                        Length = 8f,
                        Obstacles = new List<string> { "trex_statue", "rocks" },
                        Surfaces = new List<string> { "grass", "sand" },
                        Description = "Pass the T-Rex, avoid the sandy trap"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Brontosaurus Bridge",
                        Par = 3,
                        Length = 10f,
                        Obstacles = new List<string> { "bronto_neck_bridge", "valley" },
                        Surfaces = new List<string> { "grass", "wood" },
                        Description = "Cross the valley on the Bronto's neck"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Volcano Run",
                        Par = 4,
                        Length = 12f,
                        Obstacles = new List<string> { "volcano", "lava_stream_1", "lava_stream_2" },
                        Surfaces = new List<string> { "grass", "rocks" },
                        Description = "Avoid the lava flows from the volcano"
                    }
                }
            };
        }

        private static CourseTemplate CreateFantasyCastle()
        {
            return new CourseTemplate
            {
                CourseId = "fantasy_castle",
                CourseName = "Fantasy Castle",
                Description = "A magical kingdom awaits!",
                Difficulty = CourseDifficulty.Medium,
                UnlockLevel = 8,
                EntryFee = 600,
                MaxReward = 1800,
                Theme = CourseTheme.Medieval,
                TotalPar = 10, // Medium: 3+3+4
                Holes = new List<HoleTemplate>
                {
                    new HoleTemplate
                    {
                        HoleName = "Castle Gates",
                        Par = 3,
                        Length = 9f,
                        Obstacles = new List<string> { "castle_gate", "moat" },
                        Surfaces = new List<string> { "cobblestone", "grass" },
                        Description = "Through the castle gates, over the moat"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Dragon's Lair",
                        Par = 3,
                        Length = 10f,
                        Obstacles = new List<string> { "dragon_fire_breath", "gold_pile" },
                        Surfaces = new List<string> { "stone", "grass" },
                        Description = "Time your shot between fire blasts"
                    },
                    new HoleTemplate
                    {
                        HoleName = "The Royal Court",
                        Par = 4,
                        Length = 14f,
                        Obstacles = new List<string> { "throne", "knights", "fountain" },
                        Surfaces = new List<string> { "carpet", "marble" },
                        Description = "Navigate the grand royal court"
                    }
                }
            };
        }

        private static CourseTemplate CreateCircusFun()
        {
            return new CourseTemplate
            {
                CourseId = "circus_fun",
                CourseName = "Circus Fun",
                Description = "Step right up to the greatest show!",
                Difficulty = CourseDifficulty.Medium,
                UnlockLevel = 10,
                EntryFee = 800,
                MaxReward = 2400,
                Theme = CourseTheme.Carnival,
                TotalPar = 11, // Medium: 3+4+4
                Holes = new List<HoleTemplate>
                {
                    new HoleTemplate
                    {
                        HoleName = "Clown Around",
                        Par = 3,
                        Length = 8f,
                        Obstacles = new List<string> { "clown_mouth" },
                        Surfaces = new List<string> { "grass", "rubber" },
                        Description = "Putt into the clown's mouth"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Bumper Bonanza",
                        Par = 4,
                        Length = 10f,
                        Obstacles = new List<string> { "bumper_1", "bumper_2", "bumper_3", "bumper_4", "bumper_5" },
                        Surfaces = new List<string> { "rubber" },
                        Description = "Pinball-style bumpers everywhere!"
                    },
                    new HoleTemplate
                    {
                        HoleName = "The Big Top",
                        Par = 4,
                        Length = 12f,
                        Obstacles = new List<string> { "cannon", "tightrope", "spinning_platform" },
                        Surfaces = new List<string> { "grass", "wood" },
                        Description = "Multiple circus challenges in one"
                    }
                }
            };
        }

        #endregion

        #region Hard Courses (Unlock Level 15-20)

        private static CourseTemplate CreatePirateBay()
        {
            return new CourseTemplate
            {
                CourseId = "pirate_bay",
                CourseName = "Pirate Bay",
                Description = "Arrr! Navigate treacherous waters!",
                Difficulty = CourseDifficulty.Hard,
                UnlockLevel = 15,
                EntryFee = 1000,
                MaxReward = 3500,
                Theme = CourseTheme.Pirate,
                TotalPar = 12, // Hard: 4+4+4
                Holes = new List<HoleTemplate>
                {
                    new HoleTemplate
                    {
                        HoleName = "Skull Cove",
                        Par = 4,
                        Length = 11f,
                        Obstacles = new List<string> { "skull_entrance", "water_left", "water_right" },
                        Surfaces = new List<string> { "sand", "wood" },
                        Description = "Through the skull, avoid the waters"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Ship's Deck",
                        Par = 4,
                        Length = 12f,
                        Obstacles = new List<string> { "mast", "cannons", "rope_obstacles" },
                        Surfaces = new List<string> { "wood" },
                        Description = "Navigate the rocking ship deck"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Kraken's Domain",
                        Par = 4,
                        Length = 14f,
                        Obstacles = new List<string> { "tentacle_1", "tentacle_2", "tentacle_3", "whirlpool" },
                        Surfaces = new List<string> { "wood", "water_shallow" },
                        Description = "Avoid the Kraken's tentacles!"
                    }
                }
            };
        }

        private static CourseTemplate CreateSpaceOdyssey()
        {
            return new CourseTemplate
            {
                CourseId = "space_odyssey",
                CourseName = "Space Odyssey",
                Description = "Golf among the stars!",
                Difficulty = CourseDifficulty.Hard,
                UnlockLevel = 20,
                EntryFee = 1500,
                MaxReward = 5000,
                Theme = CourseTheme.Space,
                TotalPar = 13, // Hard: 4+4+5
                CustomGravity = 0.4f, // Low gravity!
                Holes = new List<HoleTemplate>
                {
                    new HoleTemplate
                    {
                        HoleName = "Moon Base",
                        Par = 4,
                        Length = 12f,
                        Obstacles = new List<string> { "crater_1", "crater_2", "moon_rocks" },
                        Surfaces = new List<string> { "moon_dust" },
                        Description = "Low gravity moon putting"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Asteroid Belt",
                        Par = 4,
                        Length = 14f,
                        Obstacles = new List<string> { "asteroid_1", "asteroid_2", "asteroid_3", "black_hole" },
                        Surfaces = new List<string> { "space_metal" },
                        Description = "Dodge asteroids, avoid the black hole"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Alien World",
                        Par = 5,
                        Length = 16f,
                        Obstacles = new List<string> { "alien_plants", "geysers", "portal" },
                        Surfaces = new List<string> { "alien_grass", "crystal" },
                        Description = "Strange physics on an alien planet"
                    }
                }
            };
        }

        #endregion

        #region Expert Courses (Unlock Level 25+)

        private static CourseTemplate CreateInfernoIsland()
        {
            return new CourseTemplate
            {
                CourseId = "inferno_island",
                CourseName = "Inferno Island",
                Description = "Survive the ultimate volcanic challenge!",
                Difficulty = CourseDifficulty.Expert,
                UnlockLevel = 25,
                EntryFee = 2000,
                MaxReward = 7500,
                Theme = CourseTheme.Volcanic,
                TotalPar = 14, // Expert: 4+5+5
                Holes = new List<HoleTemplate>
                {
                    new HoleTemplate
                    {
                        HoleName = "Lava Flow",
                        Par = 4,
                        Length = 14f,
                        Obstacles = new List<string> { "lava_stream_1", "lava_stream_2", "fire_geysers" },
                        Surfaces = new List<string> { "obsidian", "lava_crust" },
                        Description = "Thread between lava flows"
                    },
                    new HoleTemplate
                    {
                        HoleName = "The Gauntlet of Fire",
                        Par = 5,
                        Length = 16f,
                        Obstacles = new List<string> { "fire_pillars", "lava_pool", "collapsing_bridge" },
                        Surfaces = new List<string> { "stone", "metal_hot" },
                        Description = "Every step is dangerous"
                    },
                    new HoleTemplate
                    {
                        HoleName = "Volcano's Heart",
                        Par = 5,
                        Length = 18f,
                        Obstacles = new List<string> { "dragon_boss", "lava_falls", "eruption_timing" },
                        Surfaces = new List<string> { "volcanic_rock", "obsidian" },
                        Description = "Face the dragon at volcano's core"
                    }
                }
            };
        }

        #endregion
    }

    #region Template Classes

    [System.Serializable]
    public class CourseTemplate
    {
        public string CourseId;
        public string CourseName;
        public string Description;
        public CourseDifficulty Difficulty;
        public int UnlockLevel;
        public int EntryFee;
        public int MaxReward;
        public CourseTheme Theme;
        public int TotalPar;
        public float CustomGravity = 1f;
        public List<HoleTemplate> Holes;
    }

    [System.Serializable]
    public class HoleTemplate
    {
        public string HoleName;
        public int Par;
        public float Length; // meters
        public string Description;
        public List<string> Obstacles;
        public List<string> Surfaces;
    }

    #endregion
}
