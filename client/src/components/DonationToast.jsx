import { useEffect, useState } from "react";
import { Paper, Group, Text, ThemeIcon, ActionIcon, Box, Transition } from "@mantine/core";
import { IconConfetti, IconX } from "@tabler/icons-react";

export default function DonationToast() {
    const [toast, setToast]     = useState(null);
    const [visible, setVisible] = useState(false);

    const showToast = (data) => {
        setToast(data);
        setVisible(true);
        setTimeout(() => setVisible(false), 6000);
    };

    useEffect(() => {
        const handleStorage = (e) => {
            if (e.key === "sewaam_last_donation" && e.newValue) {
                try { showToast(JSON.parse(e.newValue)); } catch (_) {}
            }
        };
        const handleSameTab = (e) => { if (e.detail) showToast(e.detail); };

        window.addEventListener("storage", handleStorage);
        window.addEventListener("sewaam_donation_made", handleSameTab);
        return () => {
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("sewaam_donation_made", handleSameTab);
        };
    }, []);

    if (!toast) return null;

    return (
        <Transition mounted={visible} transition="slide-up" duration={350} timingFunction="ease">
            {(styles) => (
                <Box
                    style={{
                        ...styles,
                        position: "fixed",
                        bottom: 24,
                        left: 24,
                        zIndex: 9999,
                        maxWidth: 320,
                        width: "calc(100vw - 48px)",
                    }}
                    role="status"
                    aria-live="polite"
                >
                    <Paper
                        radius="xl"
                        p="md"
                        withBorder
                        shadow="lg"
                        style={{
                            borderLeft: "4px solid #6abf30",
                            background: "#fff",
                        }}
                    >
                        <Group gap="sm" align="flex-start" wrap="nowrap">
                            <ThemeIcon size={42} radius="xl" color="forest" variant="light" style={{ flexShrink: 0 }}>
                                <span style={{ fontSize: 20 }}>🎉</span>
                            </ThemeIcon>

                            <Box style={{ flex: 1, minWidth: 0 }}>
                                <Text size="sm" fw={600} lineClamp={1}>
                                    <Text component="span" fw={800}>{toast.name}</Text> just donated
                                </Text>
                                <Text fw={900} style={{ color: "#6abf30", fontSize: 20, lineHeight: 1.2 }}>
                                    ₹{Number(toast.amount).toLocaleString("en-IN")}
                                </Text>
                                {toast.campaign && (
                                    <Text size="xs" c="dimmed" lineClamp={1}>
                                        to <em>{toast.campaign}</em>
                                    </Text>
                                )}
                            </Box>

                            <ActionIcon
                                variant="subtle"
                                color="gray"
                                size="sm"
                                radius="xl"
                                onClick={() => setVisible(false)}
                                aria-label="Close"
                                style={{ flexShrink: 0 }}
                            >
                                <IconX size={14} />
                            </ActionIcon>
                        </Group>
                    </Paper>
                </Box>
            )}
        </Transition>
    );
}
