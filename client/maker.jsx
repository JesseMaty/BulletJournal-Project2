import { useDroppable, DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';
import { move } from '@dnd-kit/helpers';
const helper = require('./helper.js')
const React = require('react');
const { useState, useEffect } = React;
const { createRoot } = require("react-dom/client");

const handleEntry = (e, onEntryAdded, parentContainer = null) => {
    e.preventDefault();
    helper.hideError();

    const type = e.target.querySelector('#entryType').value;
    const content = e.target.querySelector('#entryContent').value;
    const color = e.target.querySelector(`#entryColor_${parentContainer}`).value;

    if (!type || !content || !color) {
        helper.handleError('All fields are required!');
        return false;
    }

    helper.sendPost(e.target.action, { type, content, color, parentContainer }, onEntryAdded);
    return false;
};
const handleContainer = (e, onContainerAdded) => {
    e.preventDefault();
    helper.hideError();

    const name = e.target.querySelector('#containerName').value;
    const color = e.target.querySelector('#containerColor').value;

    if (!name || !color) {
        helper.handleError('All fields are required!');
        return false;
    }

    helper.sendPost(e.target.action, { name, color }, onContainerAdded);
    return false;
};
// Handles the deletion of an entry based on its id
const handleDeleteEntry = (id, onEntryRemoved) => {
    helper.hideError();

    helper.sendPost('/removeEntry', { id }, onEntryRemoved);
    return false;
}

// Handles the deletion of an entry based on its id
const handleDeleteContainer = (id, onContainerRemoved) => {
    helper.hideError();

    helper.sendPost('/removeContainer', { id }, onContainerRemoved);
    return false;
}

// ----- REACT COMPONENTS -----

const ContainerForm = (props) => {
    return (
        <form id='containerForm'
            onSubmit={(e) => handleContainer(e, props.triggerReload)}
            name="containerForm"
            action="/makeContainer"
            method="POST"
            className="createForm"
        >
            <input id="containerName" type="text" name="containerName" placeholder="Enter container name" />
            <div className="colorPicker">
                <input id="containerColor" type="color" name="containerColor" defaultValue="#4bbf5c" />
                <label htmlFor="containerColor">Color</label>
            </div>
            <input className="formSubmit" type="submit" value="+" alt="Create Container" />
        </form>
    )
}

const ContainerNode = (props) => {
    const { container } = props;
    const textColor = helper.contrastColor(container.color);

    return (
        <details className="container" style={{ backgroundColor: container.color }}>
            <summary>

                <h2 style={{ color: textColor }}>{container.name}</h2>
                <button
                    className="removeContainerSubmit"
                    onClick={() => handleDeleteContainer(container._id, props.triggerReload)}
                >
                    ✖
                </button>

            </summary>

            <EntryList entries={props.entries} setEntries={props.setEntries} parentContainer={container._id} reloadEntries={props.reloadContainers} triggerReload={props.triggerReload} />

            <EntryForm parentContainer={container._id} reloadEntries={props.reloadContainers} triggerReload={props.triggerReload}></EntryForm>
        </details>
    )
}

const ContainerList = (props) => {
    // Load containers from server
    const { containers, entries } = props;

    // If no containers, create default inbox
    if (containers.length <= 0) {
        return (
            <div className="containerList">
                <h3 className="emptyList">Sorry, no containers!</h3>
            </div>
        );
    };

    const containerNodes = containers.map(container => {
        return <ContainerNode key={container._id} entries={entries} setEntries={props.setEntries} container={container} reloadContainers={props.reloadContainers} triggerReload={props.triggerReload} />
    });

    return (
        <div className='containerList'>
            {containerNodes}
        </div>
    )
}

// ===== ENTRIES =====

// Form to make an entry
const EntryForm = (props) => {
    const colorPickerID = `entryColor_${props.parentContainer}`

    return (
        <form className='createForm'
            onSubmit={(e) => {
                if (props.parentContainer) {
                    return handleEntry(e, props.triggerReload, props.parentContainer);
                }
                handleEntry(e, props.triggerReload);
            }}
            name="entryForm"
            action="/makeEntry"
            method="POST"
        >
            <select name="entryTypes" id="entryType">
                <option value="task"> •</option>
                <option value="event">◦</option>
                <option value="note"> ⁃</option>
            </select>
            <input id="entryContent" type="text" name="entryContent" placeholder="Enter entry description" />
            <div className="colorPicker">
                <input id={colorPickerID} type="color" name="entryColor" defaultValue="#4bbfa6" />
                <label htmlFor={colorPickerID}>Color</label>
            </div>
            <input className="formSubmit" type="submit" value="+" alt='Create Entry' />
        </form>
    )
};

// React element that displays an entry's data 
const EntryNode = (props) => {
    const { entry } = props;
    const typeSymbol = entry.type === 'note' ? '⁃' : entry.type === 'event' ? '◦' : '•' // default to closed-bullet (Task)
    const textColor = helper.contrastColor(entry.color);

    const { ref } = useSortable({
        id: entry._id, // Id of the entry
        index: props.index, // Index to be sorted
        type: 'entry',
        accept: (source) => { source.id !== entry._id }, // Verify that it isn't being dropped onto itself
        group: props.group,
    });

    return (
        <div ref={ref} className="entry" style={{ backgroundColor: entry.color }}>
            <h2 className="entryType" style={{ color: textColor }}>{typeSymbol} </h2>
            <h3 className="entryContent" style={{ color: textColor }}>{entry.content}</h3>

            <button
                className="removeEntrySubmit"
                onClick={() => handleDeleteEntry(entry._id, props.triggerReload)}
                style={{ color: textColor }}
            >✖</button>
        </div>
    )
}

// Component to display list of Entries
// Entries are stored in array using useState hook: allowing updating/rerendering
// An effect loads entries from server and updates state
// useEffect hook has props.reloadEntries as dependency
const EntryList = (props) => {
    const currentEntries = props.entries[props.parentContainer] || [];
    const { ref } = useDroppable({
        id: props.parentContainer,
        type: 'entryList',
        accept: 'entry',

    });

    if (currentEntries.length === 0) {
        return (
            <div ref={ref} className="entryList">
                <h3 className="emptyList">No Entries Yet!</h3>
            </div>
        );
    };

    const entryNodes = currentEntries.map((entry, index) => {
        return <EntryNode key={entry._id} entry={entry} index={index} group={props.parentContainer} triggerReload={props.triggerReload} />
    });

    return (
        <div ref={ref} className='entryList'>
            {entryNodes}
        </div>
    );
};

const App = () => {
    // Create stateful variable reloadEntries
    const [reloadEntries, setReloadEntries] = useState(false); // Boolean
    const [containers, setContainers] = useState([]); // Containers
    const [entries, setEntries] = useState({}); // Entries
    const [currentUser, setCurrentUser] = useState("");
    const [isPremium, setPremium] = useState(true);
    const [owner, setOwner] = useState("");

    // Load entries and containers from server
    useEffect(() => {
        const loadDataFromServer = async () => {
            // Get Account details
            const accountDetailsResponse = await fetch('/getAccountDetails');
            const accountData = await accountDetailsResponse.json();
            const username = accountData.username;
            const premiumState = accountData.isPremium;
            const accountID = accountData._id;

            setCurrentUser(username || "guest");
            setPremium(premiumState);
            setOwner(accountID);

            // Get entry and container data
            const entriesResponse = await fetch(`/getEntries`);
            const entryData = await entriesResponse.json();
            const containersResponse = await fetch('/getContainers');
            const containerData = await containersResponse.json();

            // Group the entries based on their parent containers
            const groupedEntries = {};

            if (accountID) {
                groupedEntries[accountID] = [];
            }

            // Create empty arrays for each container without entries in groupedEntries
            containerData.containers.forEach(container => {
                if (!groupedEntries[container._id]) {
                    groupedEntries[container._id] = [];
                }
            })

            entryData.entries.forEach(entry => {
                const parentID = entry.parentContainer;

                // Create a new group for the container if one doesn't exist
                if (!groupedEntries[parentID]) {
                    groupedEntries[parentID] = []
                };

                groupedEntries[parentID].push({ ...entry, id: entry._id });
            })

            setEntries(groupedEntries);
            setContainers(containerData.containers);
        };
        loadDataFromServer();
    }, [reloadEntries]);

    return (
        <DragDropProvider
            // when drag is over, move the entry using dnd-kit's move helper
            onDragOver={(event) => {
                setEntries((entries) => move(entries, event));
            }}
            onDragEnd={(event) => {
                // operation holds a source and target, extract entry id and target id and post to /moveEntry
                const { source, target } = event.operation;
                if (!source || !target) return;

                helper.sendPost('/moveEntry', { id: source.id, parentContainer: target.id });
            }}>
            <div id="homeContent">
                <div className="sidebar-ad" id="left-sidebar">{!isPremium ? <img src="/assets/img/sidebar_ad.png" alt="sidebar ad" /> : null}</div>
                <div id="inbox">
                    <h1>Inbox</h1>
                    <EntryList entries={entries} setEntries={setEntries} reloadEntries={reloadEntries} parentContainer={owner} triggerReload={() => setReloadEntries(!reloadEntries)} />
                    <div id="makeEntry">
                        {/* When rendering entryForm, create triggerReload prop.
                Function calls setReloadEntry, and passes in negation of
                reload entries into the entryList */}
                        <EntryForm parentContainer={owner} triggerReload={() => setReloadEntries(!reloadEntries)} />
                    </div>
                </div>
                <div id="containers">
                    <h1>Containers</h1>
                    <ContainerList containers={containers} entries={entries} setEntries={setEntries} reloadContainers={reloadEntries} triggerReload={() => setReloadEntries(!reloadEntries)} />
                    <div id="makeContainer">
                        <ContainerForm triggerReload={() => setReloadEntries(!reloadEntries)} />
                    </div>
                </div>
                <div className="sidebar-ad" id="right-sidebar">{!isPremium ? <img src="/assets/img/sidebar_ad.png" alt="sidebar ad" /> : null}</div>
            </div>
        </DragDropProvider>
    );
};

const init = () => {
    const root = createRoot(document.getElementById('app'));
    root.render(<App />);
};

window.onload = init;