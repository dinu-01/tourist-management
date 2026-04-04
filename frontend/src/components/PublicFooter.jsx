import { Box, Container, Grid, Typography, IconButton } from "@mui/material";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import TwitterIcon from "@mui/icons-material/Twitter";

export default function PublicFooter() {
  return (
    <Box sx={{ mt: 6, py: 4, bgcolor: "#0f172a", color: "#e2e8f0" }}>
      <Container maxWidth="xl">
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="body2">
              © {new Date().getFullYear()} Booking.Sudern All rights reserved.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ display: "flex", justifyContent: { xs: "flex-start", md: "flex-end" }, gap: 1 }}>
              <IconButton sx={{ color: "#e2e8f0" }}>
                <FacebookIcon />
              </IconButton>
              <IconButton sx={{ color: "#e2e8f0" }}>
                <InstagramIcon />
              </IconButton>
              <IconButton sx={{ color: "#e2e8f0" }}>
                <TwitterIcon />
              </IconButton>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
