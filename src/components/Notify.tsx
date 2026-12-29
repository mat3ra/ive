/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/anchor-is-valid */
import AccountCard from "@mat3ra/cove/dist/mui-composed/components/account/AccountCard";
import { EMAIL_NOTIFICATIONS } from "@mat3ra/ide";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonGroup from "@mui/material/ButtonGroup";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import OutlinedInput from "@mui/material/OutlinedInput";
import Paper from "@mui/material/Paper";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import setClass from "classnames";
import React from "react";

/** Minimal shape of an account-user entry, as passed from the host application. */
export interface AccountUser {
    entity: { id: string | number; email: string; [key: string]: unknown };
    account: { entity: { name?: string; [key: string]: unknown } };
}

interface NotifyProps {
    notify?: string;
    email?: string;
    accountUsers: AccountUser[];
    editable?: boolean;
    onUpdate: (payload: { notify: string; email: string }) => void;
}

interface NotifyState {
    notify: string;
    isBegin: boolean;
    isAbort: boolean;
    isEnd: boolean;
    selectedUsers: AccountUser[];
}

const IS_BEGIN = "isBegin";
const IS_ABORT = "isAbort";
const IS_END = "isEnd";

const MenuProps = {
    id: "users-multiselect-menu",
    slotProps: {
        paper: {
            style: {
                maxHeight: 224,
                width: 250,
            },
        },
    },
};

class Notify extends React.Component<NotifyProps, NotifyState> {
    static defaultProps = {
        editable: true,
    };

    constructor(props: NotifyProps) {
        super(props);

        const { notify = "", email, accountUsers } = this.props;

        const emails = email ? email.split(",") : [];

        const selectedUsers = (accountUsers ?? []).filter((user) => {
            return emails.includes(user?.entity?.email);
        });

        this.state = {
            notify,
            isBegin: notify.includes("b"),
            isAbort: notify.includes("a"),
            isEnd: notify.includes("e"),
            selectedUsers,
        };
    }

    selectNotifyAccount = (event: SelectChangeEvent<AccountUser[]>) => {
        const selectedUsers = event.target.value as AccountUser[];
        const { editable, onUpdate } = this.props;
        const { isBegin, isAbort, isEnd } = this.state;

        if (!editable) {
            return; // do nothing if not editable
        }

        if (!selectedUsers.length) {
            this.setState(
                {
                    notify: EMAIL_NOTIFICATIONS.never,
                    selectedUsers: [],
                    isBegin: false,
                    isAbort: false,
                    isEnd: false,
                },
                () => {
                    const { notify } = this.state;
                    onUpdate({ notify, email: "" });
                },
            );
        } else if (selectedUsers.length && !(isBegin && isAbort && isEnd)) {
            this.setState(
                {
                    notify: EMAIL_NOTIFICATIONS.abe,
                    selectedUsers,
                    isBegin: true,
                    isAbort: true,
                    isEnd: true,
                },
                () => {
                    const { notify, selectedUsers: users } = this.state;
                    onUpdate({ notify, email: users.map((user) => user.entity.email).join(",") });
                },
            );
        } else {
            let updatedNotify = "";

            if (isAbort) updatedNotify += "a";
            if (isBegin) updatedNotify += "b";
            if (isEnd) updatedNotify += "e";

            this.setState(
                {
                    notify: updatedNotify,
                    selectedUsers,
                    isBegin,
                    isAbort,
                    isEnd,
                },
                () => {
                    const { notify, selectedUsers: users } = this.state;
                    onUpdate({ notify, email: users.map((user) => user.entity.email).join(",") });
                },
            );
        }
    };

    toggleOption(optionName: string) {
        const { onUpdate } = this.props;
        const { selectedUsers } = this.state;
        const isSelectedUsers = !!selectedUsers.length;
        let updatedState: Partial<NotifyState>;

        if (!isSelectedUsers) {
            return;
        }

        switch (optionName) {
            case IS_BEGIN:
                updatedState = this.toggleBeginOption();
                break;
            case IS_ABORT:
                updatedState = this.toggleAbortOption();
                break;
            case IS_END:
                updatedState = this.toggleEndOption();
                break;
            default:
                throw new Error(`Not supported optionName ${optionName}`);
        }

        this.setState(
            (prevState) => ({ ...prevState, ...updatedState }),
            () => {
                const { notify, selectedUsers: users } = this.state;
                onUpdate({
                    notify: users.length ? notify : EMAIL_NOTIFICATIONS.never,
                    email: users.length ? users.map((user) => user.entity.email).join(",") : "",
                });
            },
        );
    }

    toggleBeginOption() {
        const { isAbort, isBegin, isEnd, selectedUsers } = this.state;

        let updatedUsers = selectedUsers;
        let updatedNotify = "";
        if (!isAbort && !isEnd && isBegin) {
            updatedUsers = [];
            updatedNotify = EMAIL_NOTIFICATIONS.never;
        } else {
            if (isAbort) updatedNotify += "a";
            if (!isBegin) updatedNotify += "b";
            if (isEnd) updatedNotify += "e";
        }

        return { notify: updatedNotify, selectedUsers: updatedUsers, isBegin: !isBegin };
    }

    toggleAbortOption() {
        const { isAbort, isBegin, isEnd, selectedUsers } = this.state;

        let updatedUsers = selectedUsers;
        let updatedNotify = "";
        if (isAbort && !isEnd && !isBegin) {
            updatedUsers = [];
            updatedNotify = EMAIL_NOTIFICATIONS.never;
        } else {
            if (!isAbort) updatedNotify += "a";
            if (isBegin) updatedNotify += "b";
            if (isEnd) updatedNotify += "e";
        }

        return { notify: updatedNotify, selectedUsers: updatedUsers, isAbort: !isAbort };
    }

    toggleEndOption() {
        const { isAbort, isBegin, isEnd, selectedUsers } = this.state;

        let updatedUsers = selectedUsers;
        let updatedNotify = "";
        if (!isAbort && isEnd && !isBegin) {
            updatedUsers = [];
            updatedNotify = EMAIL_NOTIFICATIONS.never;
        } else {
            if (isAbort) updatedNotify += "a";
            if (isBegin) updatedNotify += "b";
            if (!isEnd) updatedNotify += "e";
        }

        return { notify: updatedNotify, selectedUsers: updatedUsers, isEnd: !isEnd };
    }

    render() {
        const { editable, accountUsers } = this.props;
        const { isBegin, isAbort, isEnd, selectedUsers } = this.state;
        const isSelectedUsers = selectedUsers.length;

        return (
            <Paper sx={{ mb: 3, p: 3 }}>
                <Box>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            mb: 1,
                        }}
                    >
                        Notifications
                    </Typography>
                    <FormControl fullWidth>
                        <InputLabel id="users-label">Select users</InputLabel>
                        <Select
                            id="users-multiselect"
                            labelId="users-label"
                            multiple
                            value={selectedUsers}
                            onChange={this.selectNotifyAccount}
                            input={<OutlinedInput label="Select users" />}
                            renderValue={(selected) => {
                                return (selected as AccountUser[])
                                    .map((user) => user.account.entity.name)
                                    .join(", ");
                            }}
                            MenuProps={MenuProps}
                            disabled={!editable}
                        >
                            {accountUsers.map((item) => (
                                <MenuItem
                                    key={item.entity.id}
                                    value={item as unknown as string}
                                    className="users-multiselect-item"
                                >
                                    <Checkbox
                                        checked={
                                            !!selectedUsers.find(
                                                (user) => user.entity.email === item.entity.email,
                                            )
                                        }
                                    />
                                    <AccountCard
                                        account={item.account.entity}
                                        subtitle={item.entity.email}
                                    />
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
                <Box
                    sx={{
                        mt: 2,
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <Typography variant="subtitle1">Events</Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            mb: 1,
                        }}
                    >
                        Choose events to trigger notifications
                    </Typography>
                    <ButtonGroup size="small">
                        <Button
                            className={setClass({
                                unset: !isBegin,
                                active: isBegin,
                                disabled: !editable || !isSelectedUsers,
                            })}
                            variant={isBegin ? "contained" : "outlined"}
                            disabled={!editable || !isSelectedUsers}
                            id="email-opt-b"
                            onClick={() => this.toggleOption(IS_BEGIN)}
                        >
                            Started
                        </Button>
                        <Button
                            className={setClass({
                                unset: !isAbort,
                                active: isAbort,
                                disabled: !editable || !isSelectedUsers,
                            })}
                            variant={isAbort ? "contained" : "outlined"}
                            disabled={!editable || !isSelectedUsers}
                            id="email-opt-a"
                            onClick={() => this.toggleOption(IS_ABORT)}
                        >
                            Aborted
                        </Button>
                        <Button
                            className={setClass({
                                unset: !isEnd,
                                active: isEnd,
                                disabled: !editable || !isSelectedUsers,
                            })}
                            variant={isEnd ? "contained" : "outlined"}
                            disabled={!editable || !isSelectedUsers}
                            id="email-opt-e"
                            onClick={() => this.toggleOption(IS_END)}
                        >
                            Ended
                        </Button>
                    </ButtonGroup>
                </Box>
            </Paper>
        );
    }
}

export default Notify;
