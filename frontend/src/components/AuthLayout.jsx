import { Box, Paper, Typography, IconButton } from "@mui/material";
import { motion } from "framer-motion";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import TwitterIcon from "@mui/icons-material/Twitter";

export default function AuthLayout({
  bgImage,
  titleLeft,
  subtitleLeft,
  quoteTitle,
  quoteSubtitle,
  children,
}) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100vw",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* dark overlay */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.40)",
        }}
      />

      {/* FULL WIDTH LAYOUT (no Container maxWidth) */}
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: { xs: 2, sm: 4, md: 8 },
          gap: { xs: 3, md: 6 },
        }}
      >
        {/* Left glass card */}
        <Paper
          component={motion.div}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          sx={{
            width: { xs: "100%", sm: 420 },
            maxWidth: 460,
            p: 4,
            borderRadius: 5,
            background: "rgba(255,255,255,0.12)",
            border: "1px solid rgba(255,255,255,0.22)",
            backdropFilter: "blur(14px)",
            boxShadow: "0 18px 60px rgba(0,0,0,0.35)",
            color: "white",
          }}
        >
          <Typography variant="h5" fontWeight={900}>
            {titleLeft}
          </Typography>

          <Typography sx={{ mt: 0.8, opacity: 0.9 }}>
            {subtitleLeft}
          </Typography>

          <Box sx={{ mt: 3 }}>{children}</Box>
        </Paper>

        {/* Right quote section */}
        <Box
          component={motion.div}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          sx={{
            display: { xs: "none", md: "block" },
            color: "white",
            maxWidth: 760,
          }}
        >
          <Typography
            sx={{
              fontSize: 52,
              fontWeight: 900,
              lineHeight: 1.05,
              textTransform: "uppercase",
              textShadow: "0 10px 30px rgba(0,0,0,0.45)",
            }}
          >
            {quoteTitle}
          </Typography>

          <Typography sx={{ mt: 2, fontSize: 16, opacity: 0.9 }}>
            {quoteSubtitle}
          </Typography>

          <Box sx={{ mt: 3, display: "flex", gap: 1 }}>
            <IconButton sx={{ color: "white" }}>
              <FacebookIcon />
            </IconButton>
            <IconButton sx={{ color: "white" }}>
              <InstagramIcon />
            </IconButton>
            <IconButton sx={{ color: "white" }}>
              <LinkedInIcon />
            </IconButton>
            <IconButton sx={{ color: "white" }}>
              <TwitterIcon />
            </IconButton>
          </Box>
        </Box>
      </Box>

      {/* Bottom footer */}
      <Typography
        component={motion.div}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
        sx={{
          position: "absolute",
          bottom: 18,
          width: "100%",
          textAlign: "center",
          color: "rgba(255,255,255,0.9)",
          fontWeight: 600,
        }}
      >
        Sri Lanka Tourism • Safe • Fast • Easy
      </Typography>
    </Box>
  );
}